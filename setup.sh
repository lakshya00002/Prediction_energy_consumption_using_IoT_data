#!/bin/bash

echo "🚀 Setting up Energy Prediction Application..."

# Backend setup
echo ""
echo "📦 Setting up backend..."
cd backend

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install dependencies
echo "Installing Python dependencies..."
pip install -r requirements.txt

# Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
    echo "Creating .env file..."
    cat > .env << EOF
DATABASE_URL=sqlite:///./energy_predictions.db
HOST=0.0.0.0
PORT=8000
EOF
    echo "✅ Created .env file"
else
    echo "⚠️  .env file already exists, skipping..."
fi

# Check for model.pkl
if [ ! -f "model.pkl" ]; then
    echo "⚠️  WARNING: model.pkl not found in backend directory!"
    echo "   Please add your trained ML model file to backend/model.pkl"
    echo "   See backend/MODEL_SETUP.md for instructions"
else
    echo "✅ Found model.pkl"
fi

cd ..

# Frontend setup
echo ""
echo "📦 Setting up frontend..."
cd frontend

# Install dependencies
echo "Installing Node.js dependencies..."
npm install

# Create .env.local file if it doesn't exist
if [ ! -f ".env.local" ]; then
    echo "Creating .env.local file..."
    cat > .env.local << EOF
NEXT_PUBLIC_API_URL=http://localhost:8000
EOF
    echo "✅ Created .env.local file"
else
    echo "⚠️  .env.local file already exists, skipping..."
fi

cd ..

echo ""
echo "✅ Setup complete!"
echo ""
echo "To start the application:"
echo ""
echo "Backend:"
echo "  cd backend"
echo "  source venv/bin/activate"
echo "  uvicorn main:app --reload"
echo ""
echo "Frontend (in a new terminal):"
echo "  cd frontend"
echo "  npm run dev"
echo ""
echo "Or use Docker:"
echo "  docker-compose up --build"
echo ""

