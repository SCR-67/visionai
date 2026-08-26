import time
from PIL import Image
from models.face_model import face_engine
from utils.image_processing import load_image_from_bytes, generate_base64_thumbnail
from database.database import SessionLocal
from database.models import AnalysisLog

class FaceDetectionService:
    @staticmethod
    def detect(file_bytes: bytes, filename: str = "image.jpg") -> dict:
        """
        Detect faces in image and return bounding boxes + count.
        """
        start_time = time.time()
        image = load_image_from_bytes(file_bytes)
        img_width, img_height = image.size
        
        faces = face_engine.detect_faces(image)
        faces_detected = len(faces)
        proc_time = (time.time() - start_time) * 1000

        thumbnail = generate_base64_thumbnail(image)

        # Log to database
        db = SessionLocal()
        try:
            log_entry = AnalysisLog(
                filename=filename,
                task_type="Face Detection",
                prediction=f"{faces_detected} Faces" if faces_detected > 0 else "No Faces",
                confidence=faces[0]["confidence"] if faces_detected > 0 else 1.0,
                faces_detected=faces_detected,
                processing_time_ms=proc_time,
                model_used="OpenCV Haar/DNN Detector",
                is_demo=False,
                thumbnail_data=thumbnail
            )
            db.add(log_entry)
            db.commit()
        except Exception as e:
            print(f"[WARNING] History log save error: {e}")
            db.rollback()
        finally:
            db.close()

        return {
            "faces_detected": faces_detected,
            "faces": faces,
            "image_dimensions": {
                "width": img_width,
                "height": img_height
            },
            "processing_time_ms": round(proc_time, 2),
            "status": "success" if faces_detected > 0 else "no_faces"
        }

face_detection_service = FaceDetectionService()
