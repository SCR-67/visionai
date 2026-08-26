from fastapi import APIRouter, File, UploadFile, HTTPException
from services.face_detection_service import face_detection_service
from config import ALLOWED_EXTENSIONS, MAX_UPLOAD_SIZE_MB

router = APIRouter(prefix="/api", tags=["Face Detection"])

@router.post("/detect-faces")
async def detect_faces(image: UploadFile = File(...)):
    """
    Detect faces in uploaded image and return bounding boxes and count.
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
        result = face_detection_service.detect(file_bytes, filename=filename)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Face detection failed: {str(e)}")
