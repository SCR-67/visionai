import os
from pathlib import Path

# Base directories
BASE_DIR = Path(__file__).resolve().parent
DATABASE_DIR = BASE_DIR / "database"
UPLOADS_DIR = BASE_DIR / "uploads"
REGISTERED_FACES_DIR = UPLOADS_DIR / "registered_faces"
MODELS_WEIGHTS_DIR = BASE_DIR / "models_weights"

# Ensure directories exist
DATABASE_DIR.mkdir(parents=True, exist_ok=True)
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
REGISTERED_FACES_DIR.mkdir(parents=True, exist_ok=True)
MODELS_WEIGHTS_DIR.mkdir(parents=True, exist_ok=True)

# Database
SQLITE_DB_PATH = DATABASE_DIR / "visionai.db"
DATABASE_URL = f"sqlite:///{SQLITE_DB_PATH}"

# Model configuration
CONVNEXT_WEIGHTS_PATH = MODELS_WEIGHTS_DIR / "convnext_base_model.keras"
CONVNEXT_FALLBACK_H5 = MODELS_WEIGHTS_DIR / "convnext_base_model.h5"

# Face Recognition Settings
FACE_SIMILARITY_THRESHOLD = 0.65  # Cosine similarity threshold for face match
MAX_UPLOAD_SIZE_MB = 10
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}

APP_NAME = "VisionAI"
APP_SUBTITLE = "AI Image Detection & Face Recognition"
APP_VERSION = "1.0.0"
