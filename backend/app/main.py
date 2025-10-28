from fastapi import FastAPI
from app.db.database import Base, engine
from app.models.accident import Accident
from app.routes import accidents

app = FastAPI(title="WildTrack API", version="0.3.0")

Base.metadata.create_all(bind=engine)

app.include_router(accidents.router)

@app.get("/")
def root():
    return {"message": "API de WildTrack conectada a PostgreSQL 🚗🦌"}
