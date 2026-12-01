import uvicorn
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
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
    """Safely add new location columns to existing SQLite predictions table if missing."""
    new_cols = {
        "country": "VARCHAR DEFAULT 'India'",
        "state": "VARCHAR DEFAULT ''",
        "district": "VARCHAR DEFAULT ''",
        "village": "VARCHAR DEFAULT ''",
        "water_availability": "VARCHAR DEFAULT 'Moderate'",
    }
    with engine.connect() as conn:
        res = conn.execute(text("PRAGMA table_info(predictions)"))
        existing_cols = {row[1] for row in res.fetchall()}
        for col, col_def in new_cols.items():
            if col not in existing_cols:
                conn.execute(text(f"ALTER TABLE predictions ADD COLUMN {col} {col_def}"))
        conn.commit()


_ensure_prediction_location_columns()

# Seed 20 crops and 36 Indian States/UTs + 716 districts into SQLite on startup
with SessionLocal() as _db:
    seed_crops_if_empty(_db)
    seed_locations_if_empty(_db)

app = FastAPI(
    title="FarmProfit API",
    description="AI-Based Agricultural Profitability Prediction and Decision Support System",
    version="1.0.0",
)

# CORS – allow React dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "*"],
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
    return prediction.create_prediction(pred=pred, current_user=current_user, db=db)


@app.get("/", tags=["Health"])
def health_check():
    return {"status": "ok", "app": "FarmProfit API"}


if __name__ == "__main__":
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
