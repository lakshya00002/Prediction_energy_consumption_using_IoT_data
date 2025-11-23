import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface PredictionRequest {
  pincode: string;
  date: string;
  time: string;
}

export interface PredictionResponse {
  prediction: number;
  timestamp: string;
}

export interface HistoryEntry {
  id: number;
  pincode: string;
  datetime: string;
  prediction: number;
  created_at: string;
}

export const predictionApi = {
  predict: async (data: PredictionRequest): Promise<PredictionResponse> => {
    try {
      const response = await apiClient.post<PredictionResponse>('/api/predict', data);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data?.detail || 'Prediction failed');
      }
      throw error;
    }
  },

  getHistory: async (): Promise<HistoryEntry[]> => {
    try {
      const response = await apiClient.get<HistoryEntry[]>('/api/history');
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data?.detail || 'Failed to fetch history');
      }
      throw error;
    }
  },

  deletePrediction: async (id: number): Promise<void> => {
    try {
      await apiClient.delete(`/api/history/${id}`);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data?.detail || 'Failed to delete prediction');
      }
      throw error;
    }
  },
};

