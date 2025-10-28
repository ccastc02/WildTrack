from pydantic import BaseModel
from typing import Optional

class AccidentBase(BaseModel):
    latitude: float
    longitude: float
    date: str
    road: Optional[str] = None

class AccidentCreate(AccidentBase):
    pass

class AccidentResponse(AccidentBase):
    id: int

    class Config:
        orm_mode = True
