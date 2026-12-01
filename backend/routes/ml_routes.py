from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas, utils
from ..database import get_db
from ..ml.train import predict_profit as ml_predict, get_performance, train_models

router = APIRouter()


@router.post("/predict", response_model=schemas.MLPredictResponse)
def ml_prediction(
    pred: schemas.PredictionCreate,
    current_user: models.User = Depends(utils.get_current_user),
):
    """Return both formula-based and ML-based profit predictions."""
    # Formula (authoritative)
    total_cost = (
        pred.seed_cost
        + pred.fertilizer_cost
        + pred.pesticide_cost
        + pred.labor_cost
        + pred.irrigation_cost
        + pred.machinery_cost
        + pred.transportation_cost
    )
    expected_revenue = pred.expected_yield * pred.market_price
    formula_profit = expected_revenue - total_cost
    if formula_profit > 0:
        status = "PROFIT"
    elif formula_profit < 0:
        status = "LOSS"
    else:
        status = "BREAK-EVEN"

    # ML prediction (additional estimate)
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
    try:
        ml_profit = ml_predict(features)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"ML prediction failed: {e}")

    return schemas.MLPredictResponse(
        ml_predicted_profit=round(ml_profit, 2),
        formula_profit=round(formula_profit, 2),
        formula_status=status,
        total_cost=round(total_cost, 2),
        expected_revenue=round(expected_revenue, 2),
    )


@router.get("/performance", response_model=schemas.MLPerformanceResponse)
def model_performance(
    current_user: models.User = Depends(utils.get_current_user),
):
    """Return evaluation metrics for all trained models."""
    try:
        perf = get_performance()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Could not load metrics: {e}")

    model_list = [
        schemas.ModelMetrics(
            model_name=name,
            mae=m["mae"],
            mse=m["mse"],
            rmse=m["rmse"],
            r2=m["r2"],
        )
        for name, m in perf["metrics"].items()
    ]
    return schemas.MLPerformanceResponse(
        models=model_list,
        best_model=perf["best"],
        is_synthetic_data=True,
    )


@router.post("/train")
def retrain(current_user: models.User = Depends(utils.get_current_user)):
    """Re-train ML models."""
    best, perf = train_models()
    return {"message": "Models retrained", "best_model": best, "performance": perf}


@router.post("/compare", response_model=schemas.CropCompareResponse)
def compare_crops(
    req: schemas.CropCompareRequest,
    current_user: models.User = Depends(utils.get_current_user),
):
    """Compare profitability of multiple crops."""
    if not req.crops:
        raise HTTPException(status_code=400, detail="Provide at least one crop")

    results = []
    for c in req.crops:
        # Access attributes whether c is a dict or pydantic model
        crop_type = c.get("crop_type") if isinstance(c, dict) else getattr(c, "crop_type", "Unknown")
        seed_cost = float(c.get("seed_cost", 0) if isinstance(c, dict) else getattr(c, "seed_cost", 0))
        fertilizer_cost = float(c.get("fertilizer_cost", 0) if isinstance(c, dict) else getattr(c, "fertilizer_cost", 0))
        pesticide_cost = float(c.get("pesticide_cost", 0) if isinstance(c, dict) else getattr(c, "pesticide_cost", 0))
        labor_cost = float(c.get("labor_cost", 0) if isinstance(c, dict) else getattr(c, "labor_cost", 0))
        irrigation_cost = float(c.get("irrigation_cost", 0) if isinstance(c, dict) else getattr(c, "irrigation_cost", 0))
        machinery_cost = float(c.get("machinery_cost", 0) if isinstance(c, dict) else getattr(c, "machinery_cost", 0))
        transportation_cost = float(c.get("transportation_cost", 0) if isinstance(c, dict) else getattr(c, "transportation_cost", 0))
        expected_yield = float(c.get("expected_yield", 0) if isinstance(c, dict) else getattr(c, "expected_yield", 0))
        market_price = float(c.get("market_price", 0) if isinstance(c, dict) else getattr(c, "market_price", 0))

        total_cost = (
            seed_cost
            + fertilizer_cost
            + pesticide_cost
            + labor_cost
            + irrigation_cost
            + machinery_cost
            + transportation_cost
        )
        revenue = expected_yield * market_price
        profit = revenue - total_cost
        status = "PROFIT" if profit > 0 else ("LOSS" if profit < 0 else "BREAK-EVEN")
        results.append(
            schemas.CropCompareResult(
                crop_type=crop_type,
                expected_yield=expected_yield,
                expected_revenue=round(revenue, 2),
                total_cost=round(total_cost, 2),
                estimated_profit=round(profit, 2),
                profitability_status=status,
            )
        )

    best = max(results, key=lambda r: r.estimated_profit)
    return schemas.CropCompareResponse(results=results, best_crop=best.crop_type)
