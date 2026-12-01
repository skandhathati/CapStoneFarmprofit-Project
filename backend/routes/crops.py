from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db

router = APIRouter()


@router.get("/", response_model=list[schemas.CropOut])
def list_crops(db: Session = Depends(get_db)):
    """Return all 20 crops stored in the SQLite database."""
    return db.query(models.Crop).order_by(models.Crop.id.asc()).all()
