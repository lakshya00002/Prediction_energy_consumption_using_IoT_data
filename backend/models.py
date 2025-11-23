from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.sql import func
from database import Base

class PredictionHistory(Base):
    __tablename__ = "prediction_history"

    id = Column(Integer, primary_key=True, index=True)
    pincode = Column(String, index=True)
    datetime = Column(DateTime, index=True)
    prediction = Column(Float)
    created_at = Column(DateTime(timezone=True),default=lambda: datetime.now(timezone.utc), server_default=func.now())

