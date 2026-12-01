from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .. import models
from ..database import get_db
from ..seed_locations import load_locations_json

router = APIRouter()


@router.get("/states")
def get_states(db: Session = Depends(get_db)):
    """Return all 28 Indian states and 8 Union Territories."""
    states = (
        db.query(models.IndianState)
        .order_by(models.IndianState.type.asc(), models.IndianState.name.asc())
        .all()
    )
    meta = load_locations_json()
    return {
        "country": "India",
        "data_source": meta.get("data_source", ""),
        "total_states": sum(1 for s in states if s.type == "State"),
        "total_union_territories": sum(
            1 for s in states if s.type == "Union Territory"
        ),
        "states": [
            {
                "id": s.id,
                "name": s.name,
                "type": s.type,
                "country": s.country,
            }
            for s in states
        ],
    }
