import os
from pathlib import Path
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse

from config import UPLOADS_DIR, APP_NAME, APP_SUBTITLE, APP_VERSION
from database.database import init_db
from routes import (
    prediction,
    face_detection,
    face_recognition,
    registration,
    history,
    dashboard,
    model_info
)

# Initialize FastAPI App
app = FastAPI(
    title=f"{APP_NAME} Backend",
    description=f"{APP_SUBTITLE} API - ConvNeXt-Base and Face Recognition Pipeline",
    version=APP_VERSION
)

# Enable CORS for frontend clients (Vite dev server & production)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins for local dev flexibility
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static file serving for uploaded photos
app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")

# Include API Routers
app.include_router(prediction.router)
app.include_router(face_detection.router)
app.include_router(face_recognition.router)
app.include_router(registration.router)
app.include_router(history.router)
app.include_router(dashboard.router)
app.include_router(model_info.router)

# Mount built frontend if dist directory exists
frontend_dist = Path(__file__).resolve().parent.parent / "frontend" / "dist"
if frontend_dist.exists():
    app.mount("/", StaticFiles(directory=str(frontend_dist), html=True), name="frontend")


@app.on_event("startup")
async def startup_event():
    """Initialize database and verify directories on startup."""
    print(f"==================================================")
    print(f" Starting {APP_NAME} v{APP_VERSION} ")
    print(f" {APP_SUBTITLE} ")
    print(f"==================================================")
    init_db()
    print("[SUCCESS] SQLite database initialized.")

@app.get("/api/health")
async def health_check():
    """System health check endpoint."""
    return {
        "status": "online",
        "app": APP_NAME,
        "version": APP_VERSION,
        "database": "connected"
    }

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Global exception handler for uniform JSON error responses."""
    print(f"[UNHANDLED EXCEPTION] {request.method} {request.url}: {exc}")
    return JSONResponse(
        status_code=500,
        content={"detail": f"An internal server error occurred: {str(exc)}"}
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
