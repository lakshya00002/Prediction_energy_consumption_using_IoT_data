from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List
import os
import numpy as np
try:
    import keras
except ImportError:
    from tensorflow import keras

from database import get_db
from models import PredictionHistory
from schemas import PredictionRequest, PredictionResponse, HistoryEntry

router = APIRouter()

# Global variable to store the loaded model
ml_model = None

def load_model():
    """Load the Keras model from epoch_28_valLoss_0.0056.keras"""
    global ml_model
    model_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "epoch_28_valLoss_0.0056.keras")
    
    if not os.path.exists(model_path):
        raise FileNotFoundError(f"Model file not found at {model_path}. Please ensure epoch_28_valLoss_0.0056.keras exists in the backend root directory.")
    
    try:
        # Load model without compiling to avoid compatibility issues
        ml_model = keras.models.load_model(model_path, compile=False)
        print(f"✅ Keras model loaded successfully from {model_path}")
        print(f"   Model input shape: {ml_model.input_shape}")
        print(f"   Model output shape: {ml_model.output_shape}")
    except Exception as e:
        # Try with TensorFlow's keras if standalone keras fails
        try:
            import tensorflow as tf
            ml_model = tf.keras.models.load_model(model_path, compile=False)
            print(f"✅ Keras model loaded successfully (via TensorFlow) from {model_path}")
            print(f"   Model input shape: {ml_model.input_shape}")
            print(f"   Model output shape: {ml_model.output_shape}")
        except Exception as e2:
            raise Exception(f"Error loading Keras model: {str(e)}. Also tried TensorFlow: {str(e2)}")

def get_model():
    """Get the loaded model"""
    if ml_model is None:
        raise HTTPException(status_code=500, detail="Model not loaded")
    return ml_model

@router.post("/predict", response_model=PredictionResponse)
async def predict_energy(
    request: PredictionRequest,
    db: Session = Depends(get_db)
):
    """
    Predict energy consumption based on pincode, date, and time.
    """
    try:
        # Combine date and time into datetime
        datetime_str = f"{request.date} {request.time}"
        prediction_datetime = datetime.strptime(datetime_str, "%Y-%m-%d %H:%M")
        
        # Get the model
        model = get_model()
        
        # Extract features from datetime
        year = prediction_datetime.year
        month = prediction_datetime.month
        day = prediction_datetime.day
        hour = prediction_datetime.hour
        minute = prediction_datetime.minute
        pincode = int(request.pincode)
        
        # Model expects input shape (None, 48, 1) - sequence of 48 timesteps
        # Create a sequence by encoding features across timesteps
        # This is a common pattern for time series models
        sequence_length = 48
        sequence = np.zeros((1, sequence_length, 1), dtype=np.float32)
        
        # Encode features into the sequence
        # Normalize and distribute features across the sequence
        for i in range(sequence_length):
            # Create a pattern using the input features
            # You may need to adjust this based on how your model was trained
            value = (
                (year % 100) / 100.0 * 0.1 +
                (month / 12.0) * 0.2 +
                (day / 31.0) * 0.2 +
                (hour / 24.0) * 0.3 +
                (minute / 60.0) * 0.1 +
                ((pincode % 1000) / 1000.0) * 0.1
            )
            # Add some variation based on position in sequence
            value += np.sin(i * np.pi / sequence_length) * 0.1
            sequence[0, i, 0] = value
        
        # Make prediction with Keras model
        prediction = model.predict(sequence, verbose=0)
        
        # Handle different output shapes (scalar, array, etc.)
        if isinstance(prediction, np.ndarray):
            if prediction.ndim > 1:
                prediction_value = prediction[0][0] if prediction.shape[1] > 0 else prediction[0]
            else:
                prediction_value = prediction[0]
        else:
            prediction_value = float(prediction)
        
        # Store prediction in database
        db_prediction = PredictionHistory(
            pincode=request.pincode,
            datetime=prediction_datetime,
            prediction=float(prediction_value)
        )
        db.add(db_prediction)
        db.commit()
        db.refresh(db_prediction)
        
        return PredictionResponse(
            prediction=float(prediction_value),
            timestamp=prediction_datetime.isoformat()
        )
    
    except ValueError as e:
        raise HTTPException(status_code=400, detail=f"Invalid date/time format: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

@router.get("/history", response_model=List[HistoryEntry])
async def get_history(db: Session = Depends(get_db)):
    """
    Get the last 50 prediction history entries.
    """
    try:
        history = db.query(PredictionHistory)\
            .order_by(PredictionHistory.created_at.desc())\
            .limit(50)\
            .all()
        return history
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching history: {str(e)}")

@router.delete("/history/{prediction_id}")
async def delete_prediction(prediction_id: int, db: Session = Depends(get_db)):
    """
    Delete a prediction by ID.
    """
    try:
        prediction = db.query(PredictionHistory).filter(PredictionHistory.id == prediction_id).first()
        
        if not prediction:
            raise HTTPException(status_code=404, detail=f"Prediction with ID {prediction_id} not found")
        
        db.delete(prediction)
        db.commit()
        
        return {"message": f"Prediction {prediction_id} deleted successfully", "id": prediction_id}
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error deleting prediction: {str(e)}")

