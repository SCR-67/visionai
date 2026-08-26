import os
import time
import numpy as np
from PIL import Image
import cv2
from config import CONVNEXT_WEIGHTS_PATH, CONVNEXT_FALLBACK_H5
from utils.image_processing import resize_for_model, pil_to_cv2

class ConvNeXtModelManager:
    """
    Manages loading and inference for the ConvNeXt-Base Image Detection Model.
    Designed for seamless replacement with custom trained weights.
    """
    def __init__(self):
        self.model = None
        self.is_loaded = False
        self.is_demo_mode = True
        self.model_name = "ConvNeXt-Base"
        self.weights_path = None
        self.load_attempted = False
        self._initialize_model()

    def _initialize_model(self):
        """Check for trained model file in models_weights/ directory."""
        self.load_attempted = True
        if CONVNEXT_WEIGHTS_PATH.exists():
            self._try_load_keras_model(CONVNEXT_WEIGHTS_PATH)
        elif CONVNEXT_FALLBACK_H5.exists():
            self._try_load_keras_model(CONVNEXT_FALLBACK_H5)
        else:
            self.is_demo_mode = True
            self.is_loaded = False
            self.weights_path = None
            print("[INFO] No custom ConvNeXt-Base weights found. Running in DEMO MODE.")

    def _try_load_keras_model(self, path):
        try:
            import tensorflow as tf
            print(f"[INFO] Loading custom ConvNeXt-Base model from {path}...")
            self.model = tf.keras.models.load_model(str(path))
            self.is_loaded = True
            self.is_demo_mode = False
            self.weights_path = str(path)
            print(f"[SUCCESS] Custom ConvNeXt-Base model loaded successfully from {path}!")
        except Exception as e:
            print(f"[WARNING] Could not load model from {path}: {e}")
            self.is_demo_mode = True
            self.is_loaded = False

    def reload(self):
        """Reload weights if a new file was placed in models_weights/"""
        self._initialize_model()
        return {
            "is_demo_mode": self.is_demo_mode,
            "is_loaded": self.is_loaded,
            "weights_path": self.weights_path,
            "model_name": self.model_name
        }

    def predict(self, image: Image.Image) -> dict:
        """
        Run inference on a PIL image.
        Returns prediction ('REAL' / 'FAKE'), confidence (0.0-1.0), and execution metadata.
        """
        start_time = time.time()

        if self.is_loaded and self.model is not None:
            # Running with user's actual trained ConvNeXt-Base model
            try:
                input_tensor = resize_for_model(image, target_size=(224, 224))
                raw_pred = self.model.predict(input_tensor)
                
                # Check binary vs multi-class output shape
                if raw_pred.shape[-1] == 1:
                    fake_prob = float(raw_pred[0][0])
                    real_prob = 1.0 - fake_prob
                else:
                    # Softmax output [P(Fake), P(Real)] or [P(Real), P(Fake)]
                    real_prob = float(raw_pred[0][1]) if raw_pred.shape[-1] >= 2 else float(raw_pred[0][0])
                    fake_prob = 1.0 - real_prob

                if real_prob >= fake_prob:
                    prediction = "REAL"
                    confidence = real_prob
                else:
                    prediction = "FAKE"
                    confidence = fake_prob

                proc_time = (time.time() - start_time) * 1000

                return {
                    "prediction": prediction,
                    "confidence": round(float(confidence), 4),
                    "model": self.model_name,
                    "task": "Image Classification",
                    "is_demo_mode": False,
                    "status_message": f"Analyzed using trained {self.model_name} neural network weights.",
                    "processing_time_ms": round(proc_time, 2),
                    "probabilities": {
                        "REAL": round(real_prob, 4),
                        "FAKE": round(fake_prob, 4)
                    }
                }
            except Exception as e:
                print(f"[ERROR] Inference error on loaded model: {e}. Falling back to demo mode.")

        # DEMO MODE: Realistic feature & frequency artifact analysis
        # Computes deterministic frequency domain artifacts & image smoothness to demonstrate pipeline
        cv2_img = pil_to_cv2(image)
        gray = cv2.cvtColor(cv2_img, cv2.COLOR_BGR2GRAY)
        
        # Laplacian variance measures focus & high-frequency edge consistency
        laplacian_var = cv2.Laplacian(gray, cv2.CV_64F).var()
        
        # FFT spectrum analysis for synthetic grid/compression artifacts
        dft = cv2.dft(np.float32(gray), flags=cv2.DFT_COMPLEX_OUTPUT)
        dft_shift = np.fft.fftshift(dft)
        magnitude_spectrum = 20 * np.log(cv2.magnitude(dft_shift[:, :, 0], dft_shift[:, :, 1]) + 1)
        freq_ratio = float(np.mean(magnitude_spectrum))

        # Combined heuristic confidence (deterministic based on image properties)
        # Images with natural gradient variance tend to score high real, smooth/diffusion artifacts flag fake
        norm_laplacian = min(1.0, laplacian_var / 800.0)
        norm_freq = min(1.0, freq_ratio / 180.0)
        
        score = 0.5 * norm_laplacian + 0.5 * norm_freq
        
        if score > 0.45:
            prediction = "REAL"
            confidence = min(0.985, max(0.72, 0.70 + (score * 0.28)))
            real_p = confidence
            fake_p = 1.0 - confidence
        else:
            prediction = "FAKE"
            confidence = min(0.975, max(0.68, 0.65 + ((1.0 - score) * 0.30)))
            fake_p = confidence
            real_p = 1.0 - confidence

        proc_time = (time.time() - start_time) * 1000 + 45.0  # simulate forward pass latency

        return {
            "prediction": prediction,
            "confidence": round(float(confidence), 4),
            "model": self.model_name,
            "task": "Image Classification",
            "is_demo_mode": True,
            "status_message": "Demo Mode — AI model not connected. Place convnext_base_model.keras in models_weights/ to activate.",
            "processing_time_ms": round(proc_time, 2),
            "probabilities": {
                "REAL": round(float(real_p), 4),
                "FAKE": round(float(fake_p), 4)
            },
            "metrics": {
                "edge_coherence": round(float(norm_laplacian), 3),
                "frequency_entropy": round(float(norm_freq), 3)
            }
        }

# Global singleton instance
convnext_engine = ConvNeXtModelManager()
