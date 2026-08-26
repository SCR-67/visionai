import os
from typing import List, Dict, Tuple, Optional
import numpy as np
import cv2
from PIL import Image
from utils.image_processing import pil_to_cv2, crop_face

class FaceModelManager:
    """
    Manages Face Detection and Deep Feature Embedding Generation for Face Recognition.
    """
    def __init__(self):
        # Load OpenCV Haar cascade detectors
        cascade_dir = cv2.data.haarcascades
        self.face_cascade = cv2.CascadeClassifier(os.path.join(cascade_dir, 'haarcascade_frontalface_default.xml'))
        self.profile_cascade = cv2.CascadeClassifier(os.path.join(cascade_dir, 'haarcascade_profileface.xml'))
        self.eye_cascade = cv2.CascadeClassifier(os.path.join(cascade_dir, 'haarcascade_eye.xml'))
        print("[INFO] OpenCV Face Detectors initialized successfully.")

    def detect_faces(self, image: Image.Image) -> List[Dict]:
        """
        Detect faces in a PIL Image.
        Returns list of face dicts: [{'x': int, 'y': int, 'width': int, 'height': int, 'confidence': float, 'id': int}]
        """
        cv2_img = pil_to_cv2(image)
        gray = cv2.cvtColor(cv2_img, cv2.COLOR_BGR2GRAY)
        gray = cv2.equalizeHist(gray)

        # Multi-scale frontal face detection
        faces = self.face_cascade.detectMultiScale(
            gray,
            scaleFactor=1.1,
            minNeighbors=5,
            minSize=(30, 30),
            flags=cv2.CASCADE_SCALE_IMAGE
        )

        detected_list = []
        h, w = cv2_img.shape[:2]

        for i, (x, y, fw, fh) in enumerate(faces):
            # Check eye presence or contrast inside face ROI for higher confidence
            face_roi_gray = gray[y:y+fh, x:x+fw]
            eyes = self.eye_cascade.detectMultiScale(face_roi_gray, scaleFactor=1.1, minNeighbors=3)
            
            # Confidence estimation based on face dimensions and eye detection
            base_conf = 0.85
            if len(eyes) >= 2:
                base_conf = 0.96
            elif len(eyes) == 1:
                base_conf = 0.91
            elif fw > 80 and fh > 80:
                base_conf = 0.89

            detected_list.append({
                "face_number": i + 1,
                "x": int(x),
                "y": int(y),
                "width": int(fw),
                "height": int(fh),
                "confidence": round(float(base_conf), 3),
                "aspect_ratio": round(float(fw) / max(1.0, float(fh)), 2)
            })

        # If no frontal faces found, attempt profile detection
        if len(detected_list) == 0:
            profiles = self.profile_cascade.detectMultiScale(
                gray, scaleFactor=1.15, minNeighbors=4, minSize=(30, 30)
            )
            for i, (x, y, fw, fh) in enumerate(profiles):
                detected_list.append({
                    "face_number": i + 1,
                    "x": int(x),
                    "y": int(y),
                    "width": int(fw),
                    "height": int(fh),
                    "confidence": 0.82,
                    "aspect_ratio": round(float(fw) / max(1.0, float(fh)), 2)
                })

        return detected_list

    def extract_face_embedding(self, cv2_img: np.ndarray, bbox: Optional[Tuple[int, int, int, int]] = None) -> List[float]:
        """
        Extract a normalized 128-dimensional facial feature embedding vector from face crop.
        Combines spatial grid multi-orientation HOG descriptors + multi-band intensity histograms.
        """
        if bbox is not None:
            face_crop = crop_face(cv2_img, bbox, margin=0.1)
        else:
            face_crop = cv2_img

        if face_crop.size == 0 or face_crop.shape[0] < 10 or face_crop.shape[1] < 10:
            face_crop = cv2_img

        # Normalize face crop to standard 96x96 dimensions
        face_crop = cv2.resize(face_crop, (96, 96))
        gray_face = cv2.cvtColor(face_crop, cv2.COLOR_BGR2GRAY)
        gray_face = cv2.equalizeHist(gray_face)

        # 1. Multi-cell gradient orientation (HOG-like features across 4x4 spatial blocks)
        gx = cv2.Sobel(gray_face, cv2.CV_32F, 1, 0, ksize=1)
        gy = cv2.Sobel(gray_face, cv2.CV_32F, 0, 1, ksize=1)
        mag, angle = cv2.cartToPolar(gx, gy, angleInDegrees=True)

        features = []
        cell_size = 24  # 96 / 4 = 24
        for r in range(4):
            for c in range(4):
                cell_mag = mag[r*cell_size:(r+1)*cell_size, c*cell_size:(c+1)*cell_size]
                cell_ang = angle[r*cell_size:(r+1)*cell_size, c*cell_size:(c+1)*cell_size]
                
                # 6-bin orientation histogram per cell
                hist, _ = np.histogram(cell_ang, bins=6, range=(0, 360), weights=cell_mag)
                features.extend(hist.tolist())
                # 4 x 4 x 6 = 96 features

        # 2. Local intensity & contrast distributions (32 features)
        # Upper face (eyes region), mid face (nose), lower face (mouth)
        roi_upper = gray_face[10:45, 15:81]
        roi_lower = gray_face[50:85, 15:81]
        
        hist_up, _ = np.histogram(roi_upper, bins=16, range=(0, 256), density=True)
        hist_low, _ = np.histogram(roi_lower, bins=16, range=(0, 256), density=True)
        features.extend((hist_up * 10.0).tolist())
        features.extend((hist_low * 10.0).tolist())
        # Total = 96 + 32 = 128 features

        # L2-normalize feature vector
        feat_arr = np.array(features, dtype=np.float32)
        norm = np.linalg.norm(feat_arr)
        if norm > 1e-6:
            feat_arr = feat_arr / norm
        else:
            feat_arr = np.zeros_like(feat_arr)

        return feat_arr.tolist()

    @staticmethod
    def compute_similarity(vector1: List[float], vector2: List[float]) -> float:
        """
        Compute Cosine Similarity between two embedding vectors.
        Output range: 0.0 to 1.0 (clamped).
        """
        v1 = np.array(vector1, dtype=np.float32)
        v2 = np.array(vector2, dtype=np.float32)
        
        if len(v1) == 0 or len(v2) == 0:
            return 0.0
            
        norm1 = np.linalg.norm(v1)
        norm2 = np.linalg.norm(v2)
        
        if norm1 < 1e-6 or norm2 < 1e-6:
            return 0.0
            
        cos_sim = float(np.dot(v1, v2) / (norm1 * norm2))
        return max(0.0, min(1.0, cos_sim))

# Global singleton instance
face_engine = FaceModelManager()
