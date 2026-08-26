import os
import json
from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, Text, Boolean
from database.database import Base

class RegisteredPerson(Base):
    __tablename__ = "registered_people"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(100), nullable=False, index=True)
    image_path = Column(String(255), nullable=False)
    embedding_json = Column(Text, nullable=False)  # JSON-encoded float array (128-d or 512-d)
    face_count = Column(Integer, default=1)
    notes = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    @property
    def embedding(self):
        try:
            return json.loads(self.embedding_json)
        except Exception:
            return []

    @embedding.setter
    def embedding(self, vector):
        self.embedding_json = json.dumps(vector)

    def to_dict(self):
        filename = os.path.basename(self.image_path) if self.image_path else "avatar.jpg"
        return {
            "id": self.id,
            "name": self.name,
            "image_url": f"/uploads/registered_faces/{filename}",
            "created_at": self.created_at.strftime("%Y-%m-%d %H:%M:%S") if self.created_at else None,
            "notes": self.notes
        }

class AnalysisLog(Base):
    __tablename__ = "analysis_history"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    filename = Column(String(255), nullable=True)
    task_type = Column(String(50), default="Image Classification")  # Classification, Face Detection, Face Recognition
    prediction = Column(String(50), nullable=False)  # REAL, FAKE, MATCHED, UNKNOWN
    confidence = Column(Float, nullable=False)  # 0.0 - 1.0
    faces_detected = Column(Integer, default=0)
    processing_time_ms = Column(Float, default=0.0)
    model_used = Column(String(100), default="ConvNeXt-Base")
    is_demo = Column(Boolean, default=True)
    details_json = Column(Text, nullable=True)
    thumbnail_data = Column(Text, nullable=True)  # Base64 thumbnail for fast rendering in history
    created_at = Column(DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "filename": self.filename or "Uploaded Image",
            "task_type": self.task_type,
            "prediction": self.prediction,
            "confidence": round(self.confidence * 100, 2),
            "faces_detected": self.faces_detected,
            "processing_time_ms": round(self.processing_time_ms, 2),
            "model_used": self.model_used,
            "is_demo": self.is_demo,
            "created_at": self.created_at.strftime("%Y-%m-%d %H:%M:%S") if self.created_at else None,
            "thumbnail": self.thumbnail_data
        }
