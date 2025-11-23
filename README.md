# Energy Consumption Prediction System

A full-stack web application for predicting energy consumption based on location (pincode), date, and time. Built with Next.js 14 (App Router) frontend and FastAPI backend.

## 🏗️ Architecture

- **Frontend**: Next.js 14 with TypeScript, TailwindCSS, and Axios
- **Backend**: FastAPI (Python) with SQLAlchemy and SQLite/MySQL
- **ML Model**: Scikit-learn model loaded from `model.pkl`

## 📁 Project Structure

```
full_stack_application/
├── backend/
│   ├── main.py                 # FastAPI application entry point
│   ├── database.py             # SQLAlchemy database configuration
│   ├── models.py               # SQLAlchemy database models
│   ├── schemas.py              # Pydantic request/response schemas
│   ├── requirements.txt        # Python dependencies
│   ├── Dockerfile              # Backend Docker configuration
│   ├── .env.example            # Environment variables template
│   ├── model.pkl               # Trained ML model (you need to add this)
│   └── routers/
│       └── predict.py          # Prediction and history API routes
│
├── frontend/
│   ├── app/
│   │   ├── page.tsx            # Main prediction page
│   │   ├── history/
│   │   │   └── page.tsx        # History page
│   │   ├── layout.tsx          # Root layout with navigation
│   │   └── globals.css         # Global styles
│   ├── components/
│   │   ├── PredictionForm.tsx  # Prediction form component
│   │   └── HistoryTable.tsx    # History table component
│   ├── lib/
│   │   └── api.ts              # Axios API client
│   ├── package.json            # Node.js dependencies
│   ├── tsconfig.json           # TypeScript configuration
│   ├── tailwind.config.ts      # TailwindCSS configuration
│   ├── Dockerfile              # Frontend Docker configuration
│   └── .env.example            # Environment variables template
│
├── docker-compose.yml          # Docker Compose configuration
└── README.md                   # This file
```

## 🚀 Quick Start

### Prerequisites

- Python 3.11+
- Node.js 18+
- Docker and Docker Compose (optional, for containerized deployment)
- A trained ML model file (`model.pkl`) in the `backend/` directory

### Option 1: Local Development

#### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Create a `.env` file (copy from `.env.example`):
   ```bash
   cp .env.example .env
   ```

5. **Important**: Place your trained ML model file (`model.pkl`) in the `backend/` directory.

6. Run the backend server:
   ```bash
   uvicorn main:app --reload
   ```

   The API will be available at `http://localhost:8000`

#### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env.local` file:
   ```bash
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

   The frontend will be available at `http://localhost:3000`

### Option 2: Docker Deployment

1. **Important**: Place your trained ML model file (`model.pkl`) in the `backend/` directory.

2. Build and run with Docker Compose:
   ```bash
   docker-compose up --build
   ```

   This will start both backend and frontend services.

3. Access the application:
   - Frontend: `http://localhost:3000`
   - Backend API: `http://localhost:8000`
   - API Docs: `http://localhost:8000/docs`

## 📝 API Endpoints

### POST `/api/predict`

Predict energy consumption based on input parameters.

**Request Body:**
```json
{
  "pincode": "110001",
  "date": "2025-11-25",
  "time": "15:30"
}
```

**Response:**
```json
{
  "prediction": 234.57,
  "timestamp": "2025-11-25T15:30:00"
}
```

### GET `/api/history`

Get the last 50 prediction history entries.

**Response:**
```json
[
  {
    "id": 1,
    "pincode": "110001",
    "datetime": "2025-11-25T15:30:00",
    "prediction": 234.57,
    "created_at": "2025-11-25T15:30:05"
  }
]
```

## 🔧 Configuration

### Backend Environment Variables

Create a `.env` file in the `backend/` directory:

```env
# Database Configuration
DATABASE_URL=sqlite:///./energy_predictions.db

# For MySQL (example):
# DATABASE_URL=mysql+pymysql://username:password@localhost:3306/energy_db
```

### Frontend Environment Variables

Create a `.env.local` file in the `frontend/` directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## 🤖 ML Model Integration

The backend expects a trained scikit-learn model saved as `model.pkl` in the `backend/` directory.

**Important Notes:**

1. The model should be trained and saved using `pickle`:
   ```python
   import pickle
   with open('model.pkl', 'wb') as f:
       pickle.dump(trained_model, f)
   ```

2. The current implementation in `routers/predict.py` expects the model to accept features in this format:
   ```python
   features = [year, month, day, hour, minute, pincode]
   ```

3. **You may need to adjust the feature extraction** in `routers/predict.py` based on your actual model's input requirements.

4. If your model expects different features, modify the `predict_energy` function in `backend/routers/predict.py`.

## 🗄️ Database

The application uses SQLAlchemy with SQLite by default. The database file (`energy_predictions.db`) will be created automatically in the backend directory.

To use MySQL instead:

1. Install MySQL and create a database
2. Update `DATABASE_URL` in `.env`:
   ```env
   DATABASE_URL=mysql+pymysql://username:password@localhost:3306/energy_db
   ```
3. The tables will be created automatically on first run

## 🧪 Testing

### Test Backend API

```bash
# Health check
curl http://localhost:8000/health

# Make a prediction
curl -X POST http://localhost:8000/api/predict \
  -H "Content-Type: application/json" \
  -d '{"pincode": "110001", "date": "2025-11-25", "time": "15:30"}'

# Get history
curl http://localhost:8000/api/history
```

## 🐛 Troubleshooting

### Model Not Found Error

If you see "Model file not found", ensure:
- `model.pkl` exists in the `backend/` directory
- The file has read permissions

### CORS Errors

If you encounter CORS errors, check that:
- The frontend URL is included in `allow_origins` in `backend/main.py`
- Both services are running on the expected ports

### Database Errors

- For SQLite: Ensure the backend directory has write permissions
- For MySQL: Verify database credentials and that MySQL is running

## 📦 Production Deployment

For production deployment:

1. Set `NODE_ENV=production` for the frontend
2. Use a production-grade database (PostgreSQL/MySQL)
3. Configure proper CORS origins
4. Use environment variables for all sensitive data
5. Enable HTTPS
6. Set up proper logging and monitoring

## 🛠️ Development

### Backend Development

- The backend uses FastAPI with auto-reload enabled in development
- API documentation is available at `http://localhost:8000/docs`
- Database migrations are handled automatically via SQLAlchemy

### Frontend Development

- Next.js hot-reload is enabled in development mode
- TypeScript strict mode is enabled
- TailwindCSS is configured for JIT compilation

## 📄 License

This project is open source and available for use.

## 👤 Author

Built as a full-stack energy prediction application.

---

**Note**: Remember to add your trained `model.pkl` file to the `backend/` directory before running the application!

