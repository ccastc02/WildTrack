from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.database import SessionLocal
from app.models.schemas import AccidentCreate, AccidentResponse
from app.services.accidents import get_accidents, create_accident
from typing import List

router = APIRouter(prefix="/accidents", tags=["Accidents"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/", response_model=List[AccidentResponse])
def read_accidents(db: Session = Depends(get_db)):
    return get_accidents(db)

@router.post("/", response_model=AccidentResponse)
def add_accident(accident: AccidentCreate, db: Session = Depends(get_db)):
    return create_accident(db, accident)
