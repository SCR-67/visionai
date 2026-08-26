import io
import base64
from typing import Tuple, Optional
import numpy as np
from PIL import Image
import cv2

def load_image_from_bytes(file_bytes: bytes) -> Image.Image:
    """Load PIL Image from raw bytes and ensure RGB mode."""
    image = Image.open(io.BytesIO(file_bytes))
    if image.mode != "RGB":
        image = image.convert("RGB")
    return image

def pil_to_cv2(image: Image.Image) -> np.ndarray:
    """Convert PIL image (RGB) to OpenCV format (BGR)."""
    rgb_arr = np.array(image)
    return cv2.cvtColor(rgb_arr, cv2.COLOR_RGB2BGR)

def cv2_to_pil(cv2_img: np.ndarray) -> Image.Image:
    """Convert OpenCV image (BGR) to PIL Image (RGB)."""
    rgb_arr = cv2.cvtColor(cv2_img, cv2.COLOR_BGR2RGB)
    return Image.fromarray(rgb_arr)

def resize_for_model(image: Image.Image, target_size: Tuple[int, int] = (224, 224)) -> np.ndarray:
    """
    Resize PIL image to target size and normalize to [0, 1] range for ConvNeXt input.
    """
    resized = image.resize(target_size, Image.Resampling.BICUBIC)
    arr = np.array(resized, dtype=np.float32) / 255.0
    # Shape: (1, 224, 224, 3)
    return np.expand_dims(arr, axis=0)

def generate_base64_thumbnail(image: Image.Image, max_size: Tuple[int, int] = (160, 160)) -> str:
    """Create a lightweight base64 thumbnail string for fast UI history/gallery viewing."""
    thumb = image.copy()
    thumb.thumbnail(max_size, Image.Resampling.LANCZOS)
    buffer = io.BytesIO()
    thumb.save(buffer, format="JPEG", quality=75)
    encoded = base64.b64encode(buffer.getvalue()).decode("utf-8")
    return f"data:image/jpeg;base64,{encoded}"

def crop_face(cv2_img: np.ndarray, bbox: Tuple[int, int, int, int], margin: float = 0.15) -> np.ndarray:
    """
    Crop face with slight padding from OpenCV image.
    bbox format: (x, y, w, h)
    """
    h, w = cv2_img.shape[:2]
    x, y, bw, bh = bbox

    # Add margin
    pad_x = int(bw * margin)
    pad_y = int(bh * margin)

    x1 = max(0, x - pad_x)
    y1 = max(0, y - pad_y)
    x2 = min(w, x + bw + pad_x)
    y2 = min(h, y + bh + pad_y)

    crop = cv2_img[y1:y2, x1:x2]
    return crop
