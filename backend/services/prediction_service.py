from PIL import Image
from models.convnext_model import convnext_engine
from utils.image_processing import load_image_from_bytes, generate_base64_thumbnail
from database.database import SessionLocal
from database.models import AnalysisLog

class PredictionService:
    @staticmethod
    def predict_image(file_bytes: bytes, filename: str = "image.jpg") -> dict:
        """
        Processes image through ConvNeXt-Base model and records analysis in SQLite.
        """
        image = load_image_from_bytes(file_bytes)
        result = convnext_engine.predict(image)
        thumbnail = generate_base64_thumbnail(image)

        # Save to database log
        db = SessionLocal()
        try:
            log_entry = AnalysisLog(
                filename=filename,
                task_type="Image Classification",
                prediction=result["prediction"],
                confidence=result["confidence"],
                faces_detected=0,
                processing_time_ms=result.get("processing_time_ms", 0.0),
                model_used=result.get("model", "ConvNeXt-Base"),
                is_demo=result.get("is_demo_mode", True),
                details_json=None,
                thumbnail_data=thumbnail
            )
            db.add(log_entry)
            db.commit()
            db.refresh(log_entry)
            result["log_id"] = log_entry.id
        except Exception as e:
            print(f"[WARNING] Could not save analysis to history: {e}")
            db.rollback()
        finally:
            db.close()

        result["thumbnail"] = thumbnail
        return result

prediction_service = PredictionService()
