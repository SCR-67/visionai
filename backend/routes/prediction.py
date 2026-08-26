from fastapi import APIRouter, File, UploadFile, HTTPException
from services.prediction_service import prediction_service
from config import ALLOWED_EXTENSIONS, MAX_UPLOAD_SIZE_MB

router = APIRouter(prefix="/api", tags=["Prediction"])

@router.post("/predict")
async def predict_image(image: UploadFile = File(...)):
    """
    Analyze image using ConvNeXt-Base model to classify REAL vs FAKE and output confidence.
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
        raise HTTPException(status_code=400, detail=f"File exceeds maximum allowed size of {MAX_UPLOAD_SIZE_MB}MB")

    try:
        result = prediction_service.predict_image(file_bytes, filename=filename)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Image analysis failed: {str(e)}")
