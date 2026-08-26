import uuid
from pathlib import Path
from fastapi import APIRouter, Form, File, UploadFile, HTTPException, Depends
from sqlalchemy.orm import Session
from database.database import get_db
from database.models import RegisteredPerson
from models.face_model import face_engine
from utils.image_processing import load_image_from_bytes, pil_to_cv2
from config import REGISTERED_FACES_DIR, ALLOWED_EXTENSIONS, MAX_UPLOAD_SIZE_MB

router = APIRouter(prefix="/api", tags=["Face Registration"])

@router.post("/register-face")
async def register_face(
    name: str = Form(...),
    image: UploadFile = File(...),
    notes: str = Form(None),
    db: Session = Depends(get_db)
):
    """
    Register a person's face into the database with extracted 128-d feature embeddings.
    """
    cleaned_name = name.strip()
    if not cleaned_name:
        raise HTTPException(status_code=400, detail="Person name cannot be empty")

    filename = image.filename or "face.jpg"
    ext = "." + filename.split(".")[-1].lower() if "." in filename else ".jpg"
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"Unsupported format '{ext}'")

    file_bytes = await image.read()
    if len(file_bytes) == 0:
        raise HTTPException(status_code=400, detail="Empty image uploaded")

    if len(file_bytes) > MAX_UPLOAD_SIZE_MB * 1024 * 1024:
        raise HTTPException(status_code=400, detail=f"File exceeds {MAX_UPLOAD_SIZE_MB}MB limit")

    try:
        pil_img = load_image_from_bytes(file_bytes)
        cv2_img = pil_to_cv2(pil_img)

        # Detect face location
        detected = face_engine.detect_faces(pil_img)
        
        if len(detected) > 0:
            primary_face = detected[0]
            bbox = (primary_face["x"], primary_face["y"], primary_face["width"], primary_face["height"])
            embedding = face_engine.extract_face_embedding(cv2_img, bbox=bbox)
        else:
            # If standard cascade didn't find multiple faces, extract embedding from full cropped photo
            primary_face = None
            embedding = face_engine.extract_face_embedding(cv2_img)

        # Save face image to disk
        unique_filename = f"{uuid.uuid4().hex[:8]}_{cleaned_name.replace(' ', '_')}.jpg"
        save_path = REGISTERED_FACES_DIR / unique_filename
        pil_img.save(save_path, format="JPEG", quality=90)

        # Create Database Record
        new_person = RegisteredPerson(
            name=cleaned_name,
            image_path=str(save_path),
            embedding_json="",
            face_count=1,
            notes=notes
        )
        new_person.embedding = embedding

        db.add(new_person)
        db.commit()
        db.refresh(new_person)

        return {
            "status": "success",
            "message": f"Face for '{cleaned_name}' registered successfully.",
            "person": new_person.to_dict(),
            "face_detected": primary_face is not None,
            "detected_box": primary_face
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Registration failed: {str(e)}")

@router.get("/registered-faces")
async def list_registered_faces(db: Session = Depends(get_db)):
    """
    Get all registered people in the database.
    """
    people = db.query(RegisteredPerson).order_by(RegisteredPerson.created_at.desc()).all()
    return [p.to_dict() for p in people]

@router.delete("/registered-faces/{person_id}")
async def delete_registered_face(person_id: int, db: Session = Depends(get_db)):
    """
    Delete a registered person and associated image file.
    """
    person = db.query(RegisteredPerson).filter(RegisteredPerson.id == person_id).first()
    if not person:
        raise HTTPException(status_code=404, detail="Person not found")

    try:
        # Delete image file if exists
        img_p = Path(person.image_path)
        if img_p.exists():
            img_p.unlink()
    except Exception as e:
        print(f"[WARNING] Could not delete image file: {e}")

    db.delete(person)
    db.commit()

    return {
        "status": "success",
        "message": f"Person '{person.name}' removed successfully."
    }
