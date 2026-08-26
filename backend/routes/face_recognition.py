from fastapi import APIRouter, File, UploadFile, Query, HTTPException
from services.face_recognition_service import face_recognition_service
from config import ALLOWED_EXTENSIONS, MAX_UPLOAD_SIZE_MB, FACE_SIMILARITY_THRESHOLD

router = APIRouter(prefix="/api", tags=["Face Recognition"])

@router.post("/recognize")
async def recognize_face(
    image: UploadFile = File(...),
    threshold: float = Query(default=FACE_SIMILARITY_THRESHOLD, ge=0.1, le=1.0)
):
    """
    Recognize faces in the image by comparing feature embeddings with registered people.
    """
    if not image:
        raise HTTPException(status_code=400, detail="No image file provided")

    filename = image.filename or "uploaded_image.jpg"
    ext = "." + filename.split(".")[-1].lower() if "." in filename else ""
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file format '{ext}'. Allowed formats: {', '.join(ALLOWED_EXTENSIONS)}"
        )

    file_bytes = await image.read()
    if len(file_bytes) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    if len(file_bytes) > MAX_UPLOAD_SIZE_MB * 1024 * 1024:
        raise HTTPException(status_code=400, detail=f"File exceeds {MAX_UPLOAD_SIZE_MB}MB limit")

    try:
        result = face_recognition_service.recognize_faces(file_bytes, filename=filename, threshold=threshold)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Face recognition failed: {str(e)}")
