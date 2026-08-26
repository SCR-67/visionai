from fastapi import APIRouter
from models.convnext_model import convnext_engine
from config import CONVNEXT_WEIGHTS_PATH, MODELS_WEIGHTS_DIR

router = APIRouter(prefix="/api", tags=["Model Information"])

@router.get("/model-info")
async def get_model_info():
    """
    Get detailed architecture specification and current loaded state of ConvNeXt-Base.
    """
    weights_exist = CONVNEXT_WEIGHTS_PATH.exists()

    return {
        "model_name": "ConvNeXt-Base",
        "category": "Convolutional Neural Network / Vision Backbone",
        "is_demo_mode": convnext_engine.is_demo_mode,
        "is_loaded": convnext_engine.is_loaded,
        "weights_file_found": weights_exist,
        "weights_path": str(CONVNEXT_WEIGHTS_PATH),
        "weights_directory": str(MODELS_WEIGHTS_DIR),
        "architecture_details": {
            "parameters": "88.5 Million Parameters",
            "input_resolution": "224 x 224 x 3 (RGB)",
            "depths": "[3, 3, 27, 3]",
            "channels": "[128, 256, 512, 1024]",
            "kernel_size": "7x7 Depthwise Separable Convolutions",
            "activation": "GELU (Gaussian Error Linear Unit)",
            "normalization": "LayerNorm across channels",
            "inverted_bottleneck_ratio": "4x expansion"
        },
        "transfer_learning": {
            "pretraining_dataset": "ImageNet-1K / ImageNet-22K",
            "fine_tuning_head": "Dense(128, GELU) -> Dropout(0.3) -> Dense(2, Softmax)",
            "target_classes": ["REAL", "FAKE"]
        },
        "face_pipeline": {
            "detector": "OpenCV Multi-scale Haar & DNN Cascade",
            "feature_extractor": "128-dimensional Spatial-Orientation Gradient Vector",
            "distance_metric": "Cosine Similarity",
            "default_threshold": 0.65
        },
        "status_badge": "Loaded Trained Weights" if not convnext_engine.is_demo_mode else "Demo Mode — AI model not connected",
        "instructions": "Place your trained convnext_base_model.keras file into backend/models_weights/ to run real AI inference."
    }

@router.post("/model/reload")
async def reload_model_weights():
    """
    Reload ConvNeXt-Base model weights from models_weights/ directory.
    """
    result = convnext_engine.reload()
    return {
        "status": "success",
        "result": result,
        "message": "Model status updated"
    }
