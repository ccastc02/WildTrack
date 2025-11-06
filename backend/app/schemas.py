from pydantic import BaseModel
from datetime import datetime

class Accident(BaseModel):
    id: int
    latitude: float
    longitude: float
    description: str
    date: datetime   

    class Config:
        orm_mode = True
