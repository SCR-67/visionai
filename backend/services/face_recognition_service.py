import time
from typing import List, Dict
from PIL import Image
from models.face_model import face_engine
from utils.image_processing import load_image_from_bytes, pil_to_cv2, generate_base64_thumbnail
from database.database import SessionLocal
from database.models import RegisteredPerson, AnalysisLog
from config import FACE_SIMILARITY_THRESHOLD

class FaceRecognitionService:
    @staticmethod
    def recognize_faces(file_bytes: bytes, filename: str = "image.jpg", threshold: float = FACE_SIMILARITY_THRESHOLD) -> dict:
        """
        Detect faces in image, extract feature embeddings, compare with registered faces in SQLite.
        """
        start_time = time.time()
        image = load_image_from_bytes(file_bytes)
        img_width, img_height = image.size
        cv2_img = pil_to_cv2(image)
        thumbnail = generate_base64_thumbnail(image)

        # 1. Detect faces
        detected_faces = face_engine.detect_faces(image)

        # Retrieve registered faces from DB
        db = SessionLocal()
        registered_people: List[RegisteredPerson] = []
        try:
            registered_people = db.query(RegisteredPerson).all()
        finally:
            db.close()

        recognized_results = []
        matched_count = 0

        if len(detected_faces) == 0:
            # Fallback: tightly cropped portrait image where cascade didn't fire
            # Extract embedding from whole image to check if it's a registered person
            embedding = face_engine.extract_face_embedding(cv2_img)
            best_match = None
            best_sim = 0.0

            for person in registered_people:
                sim = face_engine.compute_similarity(embedding, person.embedding)
                if sim > best_sim:
                    best_sim = sim
                    best_match = person

            is_match = (best_sim >= threshold) and (best_match is not None)
            if is_match:
                matched_count += 1

            recognized_results.append({
                "face_number": 1,
                "x": int(img_width * 0.1),
                "y": int(img_height * 0.1),
                "width": int(img_width * 0.8),
                "height": int(img_height * 0.8),
                "identity": best_match.name if is_match else "Unknown",
                "confidence": round(float(best_sim if is_match else 0.0), 3),
                "similarity_score": round(float(best_sim), 4),
                "matched": bool(is_match),
                "person_id": best_match.id if is_match else None,
                "status": "Match Found" if is_match else "No Match"
            })
        else:
            for face in detected_faces:
                bbox = (face["x"], face["y"], face["width"], face["height"])
                embedding = face_engine.extract_face_embedding(cv2_img, bbox=bbox)

                best_match = None
                best_sim = 0.0

                for person in registered_people:
                    sim = face_engine.compute_similarity(embedding, person.embedding)
                    if sim > best_sim:
                        best_sim = sim
                        best_match = person

                is_match = (best_sim >= threshold) and (best_match is not None)
                if is_match:
                    matched_count += 1

                recognized_results.append({
                    "face_number": face["face_number"],
                    "x": face["x"],
                    "y": face["y"],
                    "width": face["width"],
                    "height": face["height"],
                    "identity": best_match.name if is_match else "Unknown",
                    "confidence": round(float(best_sim if is_match else 0.0), 3),
                    "similarity_score": round(float(best_sim), 4),
                    "matched": bool(is_match),
                    "person_id": best_match.id if is_match else None,
                    "status": "Match Found" if is_match else "No Match"
                })

        proc_time = (time.time() - start_time) * 1000

        # Save to analysis history
        db = SessionLocal()
        try:
            top_identity = recognized_results[0]["identity"] if recognized_results else "No Face"
            avg_conf = recognized_results[0]["confidence"] if recognized_results else 0.0
            log_entry = AnalysisLog(
                filename=filename,
                task_type="Face Recognition",
                prediction=f"Recognized: {top_identity}" if matched_count > 0 else "Unknown / No Match",
                confidence=avg_conf,
                faces_detected=len(recognized_results),
                processing_time_ms=proc_time,
                model_used="Face Embedding Matcher",
                is_demo=False,
                thumbnail_data=thumbnail
            )
            db.add(log_entry)
            db.commit()
        except Exception as e:
            print(f"[WARNING] History log error: {e}")
            db.rollback()
        finally:
            db.close()

        return {
            "faces_detected": len(recognized_results),
            "matched_count": matched_count,
            "faces": recognized_results,
            "registered_db_count": len(registered_people),
            "similarity_threshold": threshold,
            "image_dimensions": {
                "width": img_width,
                "height": img_height
            },
            "processing_time_ms": round(proc_time, 2)
        }

face_recognition_service = FaceRecognitionService()
