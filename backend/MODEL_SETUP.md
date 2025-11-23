# ML Model Setup Instructions

## Required Model File

The backend requires a trained machine learning model saved as `model.pkl` in the `backend/` directory.

## Model Requirements

1. **Format**: The model must be saved using Python's `pickle` module
2. **Location**: Place the file at `backend/model.pkl`
3. **Compatibility**: The model should be compatible with scikit-learn

## Saving Your Model

If you have a trained model, save it like this:

```python
import pickle

# After training your model
with open('model.pkl', 'wb') as f:
    pickle.dump(trained_model, f)
```

## Model Input Format

The current implementation in `routers/predict.py` expects the model to accept features in this format:

```python
features = [year, month, day, hour, minute, pincode]
```

**Example:**
- Input: pincode="110001", date="2025-11-25", time="15:30"
- Features: [2025, 11, 25, 15, 30, 110001]

## Customizing Model Input

If your model expects different features, you need to modify the `predict_energy` function in `backend/routers/predict.py`.

Look for this section and adjust the feature extraction:

```python
# Prepare features for prediction
features = [
    prediction_datetime.year,
    prediction_datetime.month,
    prediction_datetime.day,
    prediction_datetime.hour,
    prediction_datetime.minute,
    int(request.pincode)
]

# Make prediction
prediction_value = model.predict([features])[0]
```

## Testing Without a Model

If you want to test the application without a real model, you can create a simple mock model:

```python
from sklearn.linear_model import LinearRegression
import pickle
import numpy as np

# Create a simple mock model
model = LinearRegression()
# Train with dummy data (6 features: year, month, day, hour, minute, pincode)
X = np.random.rand(100, 6)
y = np.random.rand(100) * 1000
model.fit(X, y)

# Save the model
with open('model.pkl', 'wb') as f:
    pickle.dump(model, f)
```

**Note**: This is only for testing. Replace with your actual trained model for real predictions.

