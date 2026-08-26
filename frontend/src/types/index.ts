export interface PredictionResult {
  prediction: string;
  confidence: number;
  model: string;
  task: string;
  is_demo_mode: boolean;
  status_message?: string;
  processing_time_ms: number;
  probabilities?: {
    REAL: number;
    FAKE: number;
  };
  thumbnail?: string;
  metrics?: {
    edge_coherence: number;
    frequency_entropy: number;
  };
  log_id?: number;
}

export interface FaceBoundingBox {
  face_number: number;
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  aspect_ratio?: number;
}

export interface FaceDetectionResult {
  faces_detected: number;
  faces: FaceBoundingBox[];
  image_dimensions: {
    width: number;
    height: number;
  };
  processing_time_ms: number;
  status: string;
}

export interface RecognizedFace {
  face_number: number;
  x: number;
  y: number;
  width: number;
  height: number;
  identity: string;
  confidence: number;
  similarity_score: number;
  matched: boolean;
  person_id?: number | null;
  status: string;
}

export interface FaceRecognitionResult {
  faces_detected: number;
  matched_count: number;
  faces: RecognizedFace[];
  registered_db_count: number;
  similarity_threshold: number;
  image_dimensions: {
    width: number;
    height: number;
  };
  processing_time_ms: number;
}

export interface RegisteredPerson {
  id: number;
  name: string;
  image_url: string;
  created_at: string;
  notes?: string;
}

export interface AnalysisHistoryItem {
  id: number;
  filename: string;
  task_type: string;
  prediction: string;
  confidence: number;
  faces_detected: number;
  processing_time_ms: number;
  model_used: string;
  is_demo: boolean;
  created_at: string;
  thumbnail?: string;
}

export interface DashboardStats {
  is_demo_data: boolean;
  total_images_analyzed: number;
  faces_detected: number;
  registered_people: number;
  average_confidence: number;
  distribution: { name: string; value: number; color: string }[];
  task_breakdown: { name: string; count: number }[];
  confidence_ranges: { range: string; count: number }[];
  recent_activity: { day: string; analyses: number; faces: number }[];
}

export interface ModelInfo {
  model_name: string;
  category: string;
  is_demo_mode: boolean;
  is_loaded: boolean;
  weights_file_found: boolean;
  weights_path: string;
  weights_directory: string;
  architecture_details: {
    parameters: string;
    input_resolution: string;
    depths: string;
    channels: string;
    kernel_size: string;
    activation: string;
    normalization: string;
    inverted_bottleneck_ratio: string;
  };
  transfer_learning: {
    pretraining_dataset: string;
    fine_tuning_head: string;
    target_classes: string[];
  };
  face_pipeline: {
    detector: string;
    feature_extractor: string;
    distance_metric: string;
    default_threshold: number;
  };
  status_badge: string;
  instructions: string;
}

export interface ToastNotification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  message: string;
}
