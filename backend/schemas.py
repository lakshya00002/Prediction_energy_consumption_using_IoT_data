from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class PredictionRequest(BaseModel):
    pincode: str = "110001"
    date: str
    time: str

class PredictionResponse(BaseModel):
    prediction: float
    timestamp: str

class HistoryEntry(BaseModel):
    id: int
    pincode: str
    datetime: datetime
    prediction: float
    created_at: datetime

    class Config:
        from_attributes = True

class HistoryResponse(BaseModel):
    history: list[HistoryEntry]

