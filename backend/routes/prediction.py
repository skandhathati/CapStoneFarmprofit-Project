from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from .. import models, schemas, utils
from ..database import get_db
from ..ml.train import predict_profit as ml_predict_profit

router = APIRouter()

# Verified regional major crop belts by Indian State / UT (ICAR / DAC&FW patterns)
STATE_REGIONAL_CROPS = {
    "Punjab": {"Wheat", "Rice", "Cotton", "Maize", "Potato", "Sugarcane"},
    "Haryana": {"Wheat", "Rice", "Mustard", "Cotton", "Sugarcane", "Barley"},
    "Uttar Pradesh": {"Wheat", "Rice", "Sugarcane", "Potato", "Mustard", "Chickpea (Gram)"},
    "Maharashtra": {"Cotton", "Sugarcane", "Soybean", "Onion", "Sorghum (Jowar)", "Pigeon Pea (Tur)"},
    "Gujarat": {"Cotton", "Groundnut", "Wheat", "Mustard", "Onion", "Garlic", "Banana"},
    "Madhya Pradesh": {"Soybean", "Wheat", "Chickpea (Gram)", "Garlic", "Maize", "Mustard"},
    "Rajasthan": {"Mustard", "Barley", "Wheat", "Chickpea (Gram)", "Sorghum (Jowar)", "Groundnut"},
    "West Bengal": {"Rice", "Potato", "Mustard", "Tomato", "Banana"},
    "Bihar": {"Rice", "Wheat", "Maize", "Potato", "Banana"},
    "Andhra Pradesh": {"Rice", "Chilli", "Cotton", "Groundnut", "Turmeric", "Banana"},
    "Telangana": {"Rice", "Cotton", "Maize", "Turmeric", "Chilli", "Soybean"},
    "Karnataka": {"Rice", "Maize", "Cotton", "Sugarcane", "Sunflower", "Pigeon Pea (Tur)", "Turmeric"},
    "Tamil Nadu": {"Rice", "Sugarcane", "Groundnut", "Banana", "Cotton", "Turmeric"},
    "Kerala": {"Rice", "Banana", "Turmeric"},
    "Odisha": {"Rice", "Groundnut", "Turmeric", "Maize"},
    "Assam": {"Rice", "Mustard", "Potato", "Banana", "Turmeric"},
    "Chhattisgarh": {"Rice", "Soybean", "Chickpea (Gram)", "Maize"},
    "Jharkhand": {"Rice", "Maize", "Wheat", "Potato", "Tomato"},
    "Uttarakhand": {"Wheat", "Rice", "Sugarcane", "Potato", "Soybean"},
    "Himachal Pradesh": {"Wheat", "Maize", "Rice", "Potato", "Barley", "Tomato"},
    "Jammu and Kashmir": {"Rice", "Wheat", "Maize", "Mustard"},
    "Delhi": {"Wheat", "Mustard", "Tomato", "Potato"},
}


def _calculate(data: schemas.PredictionCreate):
    """Authoritative formula-based profit calculation."""
    total_cost = (
        data.seed_cost
        + data.fertilizer_cost
        + data.pesticide_cost
        + data.labor_cost
        + data.irrigation_cost
        + data.machinery_cost
        + data.transportation_cost
    )
    expected_revenue = data.expected_yield * data.market_price
    profit = expected_revenue - total_cost
    if profit > 0:
        status = "PROFIT"
    elif profit < 0:
        status = "LOSS"
    else:
        status = "BREAK-EVEN"
    return total_cost, expected_revenue, profit, status


def _get_location_crop_recommendations(
    db: Session, state: str, soil_type: str, season: str, water_availability: str
) -> list:
    """Recommend suitable crops from the 20-crop catalog using state, soil, season, and water."""
    all_crops = db.query(models.Crop).all()
    regional_set = STATE_REGIONAL_CROPS.get(state, set())
    scored = []

    for c in all_crops:
        score = 0
        reasons = []
        if c.crop_type in regional_set:
            score += 3
            reasons.append(f"Widely cultivated in {state}")
        if soil_type.lower() in c.ideal_soil.lower():
            score += 2
            reasons.append(f"Ideal for {soil_type} soil")
        if season.lower() in c.season.lower() or "annual" in c.season.lower():
            score += 2
            reasons.append(f"Suitable for {season} season")
        if water_availability and water_availability.lower() in c.water_requirement.lower():
            score += 1
            reasons.append(f"Matches {water_availability} water")

        if score >= 3:
            baseline_cost = (
                c.seed_cost
                + c.fertilizer_cost
                + c.pesticide_cost
                + c.labor_cost
                + c.irrigation_cost
                + c.machinery_cost
                + c.transportation_cost
            )
            baseline_profit = (c.expected_yield * c.market_price) - baseline_cost
            scored.append(
                {
                    "crop_type": c.crop_type,
                    "season": c.season,
                    "ideal_soil": c.ideal_soil,
                    "water_requirement": c.water_requirement,
                    "estimated_baseline_profit": round(baseline_profit, 2),
                    "reason": " • ".join(reasons),
                    "score": score,
                }
            )

    scored.sort(key=lambda x: (x["score"], x["estimated_baseline_profit"]), reverse=True)
    return scored[:4]


@router.post("/", response_model=schemas.PredictionOut)
def create_prediction(
    pred: schemas.PredictionCreate,
    current_user: models.User = Depends(utils.get_current_user),
    db: Session = Depends(get_db),
):
    """Create a new profit prediction (formula + ML + State validation)."""
    country = "India"
    state = (pred.state or "").strip()
    water_availability = (pred.water_availability or "Moderate").strip() or "Moderate"

    if not state and not pred.location.strip():
        raise HTTPException(
            status_code=422, detail="State / Union Territory selection is required."
        )

    if state:
        state_obj = (
            db.query(models.IndianState)
            .filter(
                (models.IndianState.name.ilike(state))
                | (models.IndianState.id == state)
            )
            .first()
        )
        if not state_obj:
            raise HTTPException(
                status_code=422, detail=f"Invalid State / Union Territory: {state}"
            )
        state = state_obj.name

    final_location = state if state else pred.location.strip()

    total_cost, expected_revenue, profit, profit_status = _calculate(pred)

    # ML prediction (additional estimate using trained numeric features)
    ml_profit = 0.0
    try:
        features = {
            "land_area": pred.land_area,
            "seed_cost": pred.seed_cost,
            "fertilizer_cost": pred.fertilizer_cost,
            "pesticide_cost": pred.pesticide_cost,
            "labor_cost": pred.labor_cost,
            "irrigation_cost": pred.irrigation_cost,
            "machinery_cost": pred.machinery_cost,
            "transportation_cost": pred.transportation_cost,
            "expected_yield": pred.expected_yield,
            "market_price": pred.market_price,
        }
        ml_profit = ml_predict_profit(features)
    except Exception:
        ml_profit = 0.0

    db_pred = models.Prediction(
        user_id=current_user.id,
        farmer_name=pred.farmer_name.strip(),
        location=final_location,
        country=country,
        state=state,
        water_availability=water_availability,
        land_area=pred.land_area,
        soil_type=pred.soil_type,
        season=pred.season,
        crop_type=pred.crop_type,
        seed_cost=pred.seed_cost,
        fertilizer_cost=pred.fertilizer_cost,
        pesticide_cost=pred.pesticide_cost,
        labor_cost=pred.labor_cost,
        irrigation_cost=pred.irrigation_cost,
        machinery_cost=pred.machinery_cost,
        transportation_cost=pred.transportation_cost,
        expected_yield=pred.expected_yield,
        market_price=pred.market_price,
        total_cost=total_cost,
        expected_revenue=expected_revenue,
        predicted_profit=profit,
        profit_status=profit_status,
        ml_predicted_profit=ml_profit,
    )
    db.add(db_pred)
    db.commit()
    db.refresh(db_pred)

    recommendations = _get_location_crop_recommendations(
        db, state, pred.soil_type, pred.season, water_availability
    )
    out = schemas.PredictionOut.from_orm(db_pred)
    out.recommended_crops = recommendations
    return out


@router.get("/", response_model=list[schemas.PredictionOut])
def list_predictions(
    crop: Optional[str] = Query(None),
    skip: int = 0,
    limit: int = 200,
    current_user: models.User = Depends(utils.get_current_user),
    db: Session = Depends(get_db),
):
    """List current user's predictions, optionally filtered by crop type."""
    q = db.query(models.Prediction).filter(
        models.Prediction.user_id == current_user.id
    )
    if crop:
        q = q.filter(models.Prediction.crop_type == crop)
    return q.order_by(models.Prediction.created_at.desc()).offset(skip).limit(limit).all()


@router.get("/{prediction_id}", response_model=schemas.PredictionOut)
def get_prediction(
    prediction_id: int,
    current_user: models.User = Depends(utils.get_current_user),
    db: Session = Depends(get_db),
):
    """Get a single prediction by ID."""
    pred = (
        db.query(models.Prediction)
        .filter(
            models.Prediction.id == prediction_id,
            models.Prediction.user_id == current_user.id,
        )
        .first()
    )
    if not pred:
        raise HTTPException(status_code=404, detail="Prediction not found")
    return pred


@router.delete("/{prediction_id}", status_code=204)
def delete_prediction(
    prediction_id: int,
    current_user: models.User = Depends(utils.get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a prediction."""
    pred = (
        db.query(models.Prediction)
        .filter(
            models.Prediction.id == prediction_id,
            models.Prediction.user_id == current_user.id,
        )
        .first()
    )
    if not pred:
        raise HTTPException(status_code=404, detail="Prediction not found")
    db.delete(pred)
    db.commit()
