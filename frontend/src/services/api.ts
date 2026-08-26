import {
  PredictionResult,
  FaceDetectionResult,
  FaceRecognitionResult,
  RegisteredPerson,
  AnalysisHistoryItem,
  DashboardStats,
  ModelInfo,
} from '../types';

const RAW_BASE = (import.meta as any).env?.VITE_API_URL || '';
export const API_BASE = RAW_BASE ? `${RAW_BASE.replace(/\/$/, '')}/api` : '/api';
export const UPLOAD_BASE = RAW_BASE ? RAW_BASE.replace(/\/$/, '') : '';


export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorDetail = `Request failed with status ${response.status}`;
    try {
      const errJson = await response.json();
      if (errJson && errJson.detail) {
        errorDetail = typeof errJson.detail === 'string' ? errJson.detail : JSON.stringify(errJson.detail);
      }
    } catch {
      // ignore json parse error
    }
    throw new ApiError(response.status, errorDetail);
  }
  return response.json();
}

export const api = {
  // 1. Image Classification with ConvNeXt-Base
  async predictImage(file: File): Promise<PredictionResult> {
    const formData = new FormData();
    formData.append('image', file);
    const response = await fetch(`${API_BASE}/predict`, {
      method: 'POST',
      body: formData,
    });
    return handleResponse<PredictionResult>(response);
  },

  // 2. Face Detection
  async detectFaces(file: File): Promise<FaceDetectionResult> {
    const formData = new FormData();
    formData.append('image', file);
    const response = await fetch(`${API_BASE}/detect-faces`, {
      method: 'POST',
      body: formData,
    });
    return handleResponse<FaceDetectionResult>(response);
  },

  // 3. Face Recognition
  async recognizeFaces(file: File, threshold: number = 0.65): Promise<FaceRecognitionResult> {
    const formData = new FormData();
    formData.append('image', file);
    const response = await fetch(`${API_BASE}/recognize?threshold=${threshold}`, {
      method: 'POST',
      body: formData,
    });
    return handleResponse<FaceRecognitionResult>(response);
  },

  // 4. Register Face
  async registerFace(name: string, file: File, notes?: string): Promise<{ status: string; message: string; person: RegisteredPerson }> {
    const formData = new FormData();
    formData.append('name', name);
    formData.append('image', file);
    if (notes) {
      formData.append('notes', notes);
    }
    const response = await fetch(`${API_BASE}/register-face`, {
      method: 'POST',
      body: formData,
    });
    return handleResponse<{ status: string; message: string; person: RegisteredPerson }>(response);
  },

  // 5. Get Registered People
  async getRegisteredFaces(): Promise<RegisteredPerson[]> {
    const response = await fetch(`${API_BASE}/registered-faces`);
    return handleResponse<RegisteredPerson[]>(response);
  },

  // 6. Delete Registered Person
  async deleteRegisteredFace(id: number): Promise<{ status: string; message: string }> {
    const response = await fetch(`${API_BASE}/registered-faces/${id}`, {
      method: 'DELETE',
    });
    return handleResponse<{ status: string; message: string }>(response);
  },

  // 7. Analysis History
  async getHistory(limit: number = 50, offset: number = 0): Promise<AnalysisHistoryItem[]> {
    const response = await fetch(`${API_BASE}/history?limit=${limit}&offset=${offset}`);
    return handleResponse<AnalysisHistoryItem[]>(response);
  },

  // 8. Delete History Item
  async deleteHistoryItem(id: number): Promise<{ status: string; message: string }> {
    const response = await fetch(`${API_BASE}/history/${id}`, {
      method: 'DELETE',
    });
    return handleResponse<{ status: string; message: string }>(response);
  },

  // 9. Clear All History
  async clearHistory(): Promise<{ status: string; message: string }> {
    const response = await fetch(`${API_BASE}/history`, {
      method: 'DELETE',
    });
    return handleResponse<{ status: string; message: string }>(response);
  },

  // 10. Dashboard Stats
  async getDashboardStats(): Promise<DashboardStats> {
    const response = await fetch(`${API_BASE}/dashboard-stats`);
    return handleResponse<DashboardStats>(response);
  },

  // 11. Model Info
  async getModelInfo(): Promise<ModelInfo> {
    const response = await fetch(`${API_BASE}/model-info`);
    return handleResponse<ModelInfo>(response);
  },

  // 12. Reload Model Weights
  async reloadModelWeights(): Promise<{ status: string; message: string; result: any }> {
    const response = await fetch(`${API_BASE}/model/reload`, {
      method: 'POST',
    });
    return handleResponse<{ status: string; message: string; result: any }>(response);
  },

  // 13. Health Check
  async checkHealth(): Promise<{ status: string; app: string; version: string; database: string }> {
    const response = await fetch(`${API_BASE}/health`);
    return handleResponse<{ status: string; app: string; version: string; database: string }>(response);
  },
};
