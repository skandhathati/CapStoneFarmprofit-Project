"""Seed all 28 Indian States, 8 Union Territories, and 716 districts into SQLite."""

import json
import os
from sqlalchemy.orm import Session
from .models import IndianState, IndianDistrict

DATA_PATH = os.path.join(
    os.path.dirname(os.path.abspath(__file__)), "data", "india_locations.json"
)


def load_locations_json() -> dict:
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def seed_locations_if_empty(db: Session) -> int:
    """Populate indian_states and indian_districts tables if empty."""
    if db.query(IndianState).count() >= 36:
        return db.query(IndianState).count()

    data = load_locations_json()
    for st in data["states"]:
        existing = db.query(IndianState).filter(IndianState.id == st["id"]).first()
        if not existing:
            db.add(
                IndianState(
                    id=st["id"],
                    name=st["name"],
                    type=st["type"],
                    country=st.get("country", "India"),
                )
            )
            db.flush()
            for dist_name in st["districts"]:
                db.add(IndianDistrict(state_id=st["id"], name=dist_name))
    db.commit()
    return db.query(IndianState).count()
