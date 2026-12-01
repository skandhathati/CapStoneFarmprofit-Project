from datetime import datetime
from pydantic import BaseModel


# ── Auth Schemas ──────────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    username: str
    email: str
    password: str
    full_name: str = ""


class UserLogin(BaseModel):
    username: str
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: int
    username: str


class UserOut(BaseModel):
    id: int
    username: str
    email: str
    full_name: str = ""
    created_at: datetime

    class Config:
        orm_mode = True


# ── Prediction Schemas ────────────────────────────────────────────────────────

class PredictionCreate(BaseModel):
    farmer_name: str
    location: str = ""
    country: str = "India"
    state: str = ""
    water_availability: str = "Moderate"
    land_area: float
    soil_type: str
    season: str
    crop_type: str
    seed_cost: float
    fertilizer_cost: float
    pesticide_cost: float
    labor_cost: float
    irrigation_cost: float
    machinery_cost: float
    transportation_cost: float
    expected_yield: float
    market_price: float


class PredictionOut(BaseModel):
    id: int
    user_id: int
    farmer_name: str
    location: str
    country: str = "India"
    state: str = ""
    water_availability: str = "Moderate"
    land_area: float
    soil_type: str
    season: str
    crop_type: str
    seed_cost: float
    fertilizer_cost: float
    pesticide_cost: float
    labor_cost: float
    irrigation_cost: float
    machinery_cost: float
    transportation_cost: float
    expected_yield: float
    market_price: float
    total_cost: float
    expected_revenue: float
    predicted_profit: float
    profit_status: str
    ml_predicted_profit: float = 0.0
    recommended_crops: list = []
    created_at: datetime

    class Config:
        orm_mode = True


# ── Dashboard Schemas ─────────────────────────────────────────────────────────

class DashboardStats(BaseModel):
    total_predictions: int
    total_revenue: float
    total_expenses: float
    average_profit: float
    profitable_crops: list = []
    loss_making_crops: list = []
    recent_predictions: list = []


class CropChartData(BaseModel):
    crop: str
    profit: float
    revenue: float
    expenses: float
    count: int


class MonthlyTrend(BaseModel):
    month: str
    profit: float
    revenue: float
    expenses: float


class ChartDataResponse(BaseModel):
    crop_profit_comparison: list = []
    monthly_trends: list = []


# ── ML Schemas ────────────────────────────────────────────────────────────────

class ModelMetrics(BaseModel):
    model_name: str
    mae: float
    mse: float
    rmse: float
    r2: float


class MLPerformanceResponse(BaseModel):
    models: list = []
    best_model: str
    is_synthetic_data: bool = True


class MLPredictResponse(BaseModel):
    ml_predicted_profit: float
    formula_profit: float
    formula_status: str
    total_cost: float
    expected_revenue: float


# ── Crop Comparison Schemas ───────────────────────────────────────────────────

class CropCompareItem(BaseModel):
    crop_type: str
    seed_cost: float
    fertilizer_cost: float
    pesticide_cost: float
    labor_cost: float
    irrigation_cost: float
    machinery_cost: float
    transportation_cost: float
    expected_yield: float
    market_price: float


class CropCompareRequest(BaseModel):
    crops: list = []


class CropCompareResult(BaseModel):
    crop_type: str
    expected_yield: float
    expected_revenue: float
    total_cost: float
    estimated_profit: float
    profitability_status: str


class CropCompareResponse(BaseModel):
    results: list = []
    best_crop: str


# ── Crop Catalog Schema ───────────────────────────────────────────────────────

class CropOut(BaseModel):
    id: int
    crop_type: str
    season: str
    ideal_soil: str
    duration_days: str
    water_requirement: str
    yield_unit: str
    seed_cost: float
    fertilizer_cost: float
    pesticide_cost: float
    labor_cost: float
    irrigation_cost: float
    machinery_cost: float
    transportation_cost: float
    expected_yield: float
    market_price: float
    notes: str = ""

    class Config:
        orm_mode = True
