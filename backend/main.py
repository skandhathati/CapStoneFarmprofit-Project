import uvicorn
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, text
from sqlalchemy.orm import Session

from . import models, schemas, utils
from .database import engine, SessionLocal, get_db
from .models import Base
from .seed_crops import seed_crops_if_empty
from .seed_locations import seed_locations_if_empty
from .routes import auth, prediction, dashboard, ml_routes, crops, locations


# Create all database tables
Base.metadata.create_all(bind=engine)


def _ensure_prediction_location_columns():
    """Safely add missing location columns to the predictions table."""

    new_cols = {
        "country": "VARCHAR DEFAULT 'India'",
        "state": "VARCHAR DEFAULT ''",
        "district": "VARCHAR DEFAULT ''",
        "village": "VARCHAR DEFAULT ''",
        "water_availability": "VARCHAR DEFAULT 'Moderate'",
    }

    inspector = inspect(engine)

    existing_cols = {
        column["name"]
        for column in inspector.get_columns("predictions")
    }

    with engine.begin() as conn:
        for col, col_def in new_cols.items():
            if col not in existing_cols:
                conn.execute(
                    text(
                        f"ALTER TABLE predictions ADD COLUMN {col} {col_def}"
                    )
                )


# Ensure prediction location columns exist
_ensure_prediction_location_columns()


# Seed crops and Indian States/UTs + districts on startup
with SessionLocal() as _db:
    seed_crops_if_empty(_db)
    seed_locations_if_empty(_db)


app = FastAPI(
    title="FarmProfit API",
    description="AI-Based Agricultural Profitability Prediction and Decision Support System",
    version="1.0.0",
)


# CORS – allow React development server and deployed frontend
app.add_middleware(
    CORSMiddleware,
   allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://farmprofit-frontend.vercel.app",
    "https://farmprofit-frontend-git-main-lakkireddy-harshitha-s-projects.vercel.app",
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register routers
app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(prediction.router, prefix="/predictions", tags=["Predictions"])
app.include_router(dashboard.router, prefix="/dashboard", tags=["Dashboard"])
app.include_router(ml_routes.router, prefix="/ml", tags=["Machine Learning"])
app.include_router(crops.router, prefix="/crops", tags=["Crops"])
app.include_router(locations.router, prefix="/api/locations", tags=["Locations"])


@app.post("/api/predict", response_model=schemas.PredictionOut, tags=["Predictions"])
def api_predict_endpoint(
    pred: schemas.PredictionCreate,
    current_user: models.User = Depends(utils.get_current_user),
    db: Session = Depends(get_db),
):
    """Location-aware profitability prediction endpoint."""
    return prediction.create_prediction(
        pred=pred,
        current_user=current_user,
        db=db,
    )


@app.get("/", tags=["Health"])
def health_check():
    return {"status": "ok", "app": "FarmProfit API"}


if __name__ == "__main__":
    uvicorn.run(
        "backend.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
    )
