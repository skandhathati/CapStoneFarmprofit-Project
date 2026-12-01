import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from .database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    full_name = Column(String, default="")
    hashed_password = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    predictions = relationship(
        "Prediction", back_populates="owner", cascade="all, delete-orphan"
    )


class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    farmer_name = Column(String, nullable=False)
    location = Column(String, nullable=False)
    country = Column(String, default="India", nullable=False)
    state = Column(String, default="", nullable=False)
    water_availability = Column(String, default="Moderate", nullable=True)
    land_area = Column(Float, nullable=False)
    soil_type = Column(String, nullable=False)
    season = Column(String, nullable=False)
    crop_type = Column(String, nullable=False)

    seed_cost = Column(Float, nullable=False)
    fertilizer_cost = Column(Float, nullable=False)
    pesticide_cost = Column(Float, nullable=False)
    labor_cost = Column(Float, nullable=False)
    irrigation_cost = Column(Float, nullable=False)
    machinery_cost = Column(Float, nullable=False)
    transportation_cost = Column(Float, nullable=False)

    expected_yield = Column(Float, nullable=False)
    market_price = Column(Float, nullable=False)

    total_cost = Column(Float, nullable=False)
    expected_revenue = Column(Float, nullable=False)
    predicted_profit = Column(Float, nullable=False)
    profit_status = Column(String, nullable=False)
    ml_predicted_profit = Column(Float, nullable=True)

    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    owner = relationship("User", back_populates="predictions")


class Crop(Base):
    __tablename__ = "crops"

    id = Column(Integer, primary_key=True, index=True)
    crop_type = Column(String, unique=True, index=True, nullable=False)
    season = Column(String, nullable=False)
    ideal_soil = Column(String, nullable=False)
    duration_days = Column(String, nullable=False)
    water_requirement = Column(String, nullable=False)
    yield_unit = Column(String, nullable=False)
    seed_cost = Column(Float, nullable=False)
    fertilizer_cost = Column(Float, nullable=False)
    pesticide_cost = Column(Float, nullable=False)
    labor_cost = Column(Float, nullable=False)
    irrigation_cost = Column(Float, nullable=False)
    machinery_cost = Column(Float, nullable=False)
    transportation_cost = Column(Float, nullable=False)
    expected_yield = Column(Float, nullable=False)
    market_price = Column(Float, nullable=False)
    notes = Column(String, default="")


class IndianState(Base):
    __tablename__ = "indian_states"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False)
    type = Column(String, nullable=False)  # "State" or "Union Territory"
    country = Column(String, default="India", nullable=False)

    districts = relationship(
        "IndianDistrict", back_populates="state_obj", cascade="all, delete-orphan"
    )


class IndianDistrict(Base):
    __tablename__ = "indian_districts"

    id = Column(Integer, primary_key=True, index=True)
    state_id = Column(String, ForeignKey("indian_states.id"), nullable=False, index=True)
    name = Column(String, nullable=False)

    state_obj = relationship("IndianState", back_populates="districts")
