from collections import defaultdict

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from .. import models, schemas, utils
from ..database import get_db

router = APIRouter()


@router.get("/analytics", response_model=schemas.DashboardStats)
def get_dashboard_analytics(
    current_user: models.User = Depends(utils.get_current_user),
    db: Session = Depends(get_db),
):
    """Return dashboard statistics computed from the user's prediction records."""
    base = db.query(models.Prediction).filter(
        models.Prediction.user_id == current_user.id
    )

    total_predictions = base.count()

    total_revenue = (
        db.query(func.coalesce(func.sum(models.Prediction.expected_revenue), 0))
        .filter(models.Prediction.user_id == current_user.id)
        .scalar()
    )

    total_expenses = (
        db.query(func.coalesce(func.sum(models.Prediction.total_cost), 0))
        .filter(models.Prediction.user_id == current_user.id)
        .scalar()
    )

    average_profit = (
        db.query(func.coalesce(func.avg(models.Prediction.predicted_profit), 0))
        .filter(models.Prediction.user_id == current_user.id)
        .scalar()
    )

    profitable = (
        db.query(models.Prediction.crop_type)
        .filter(
            models.Prediction.user_id == current_user.id,
            models.Prediction.predicted_profit > 0,
        )
        .distinct()
        .all()
    )

    loss_making = (
        db.query(models.Prediction.crop_type)
        .filter(
            models.Prediction.user_id == current_user.id,
            models.Prediction.predicted_profit < 0,
        )
        .distinct()
        .all()
    )

    recent = (
        base.order_by(models.Prediction.created_at.desc()).limit(5).all()
    )

    return schemas.DashboardStats(
        total_predictions=total_predictions,
        total_revenue=float(total_revenue),
        total_expenses=float(total_expenses),
        average_profit=float(average_profit),
        profitable_crops=[c[0] for c in profitable],
        loss_making_crops=[c[0] for c in loss_making],
        recent_predictions=recent,
    )


@router.get("/charts", response_model=schemas.ChartDataResponse)
def get_chart_data(
    current_user: models.User = Depends(utils.get_current_user),
    db: Session = Depends(get_db),
):
    """Return chart-ready data grouped by crop and by month."""
    preds = (
        db.query(models.Prediction)
        .filter(models.Prediction.user_id == current_user.id)
        .all()
    )

    # ── Crop-wise aggregation ─────────────────────────────────────────────
    crop_map: dict = defaultdict(lambda: {"profit": 0, "revenue": 0, "expenses": 0, "count": 0})
    for p in preds:
        c = crop_map[p.crop_type]
        c["profit"] += p.predicted_profit
        c["revenue"] += p.expected_revenue
        c["expenses"] += p.total_cost
        c["count"] += 1

    crop_data = [
        schemas.CropChartData(
            crop=crop,
            profit=round(v["profit"], 2),
            revenue=round(v["revenue"], 2),
            expenses=round(v["expenses"], 2),
            count=v["count"],
        )
        for crop, v in crop_map.items()
    ]

    # ── Monthly aggregation ───────────────────────────────────────────────
    month_map: dict = defaultdict(lambda: {"profit": 0, "revenue": 0, "expenses": 0})
    for p in preds:
        key = p.created_at.strftime("%Y-%m") if p.created_at else "Unknown"
        m = month_map[key]
        m["profit"] += p.predicted_profit
        m["revenue"] += p.expected_revenue
        m["expenses"] += p.total_cost

    monthly = [
        schemas.MonthlyTrend(
            month=month,
            profit=round(v["profit"], 2),
            revenue=round(v["revenue"], 2),
            expenses=round(v["expenses"], 2),
        )
        for month, v in sorted(month_map.items())
    ]

    return schemas.ChartDataResponse(
        crop_profit_comparison=crop_data,
        monthly_trends=monthly,
    )
