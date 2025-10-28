from sqlalchemy.orm import Session
from app.models.accident import Accident
from app.models.schemas import AccidentCreate

def get_accidents(db: Session):
    return db.query(Accident).all()

def create_accident(db: Session, accident: AccidentCreate):
    db_accident = Accident(**accident.dict())
    db.add(db_accident)
    db.commit()
    db.refresh(db_accident)
    return db_accident
