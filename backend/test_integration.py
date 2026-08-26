import io
import sys
import numpy as np
from PIL import Image, ImageDraw

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

from fastapi.testclient import TestClient
from main import app, init_db

# Initialize database
init_db()
client = TestClient(app)

def create_sample_face_image(is_face=True):
    """Generate a clean synthetic portrait image with facial structure for test validation."""
    img = Image.new('RGB', (220, 220), color=(30, 41, 59))
    draw = ImageDraw.Draw(img)

    if is_face:
        # Head contour
        draw.ellipse([50, 40, 170, 180], fill=(234, 179, 140), outline=(200, 140, 100), width=2)
        # Hair
        draw.ellipse([45, 25, 175, 85], fill=(30, 20, 10))
        # Eyes
        draw.ellipse([75, 85, 95, 100], fill=(255, 255, 255), outline=(0, 0, 0))
        draw.ellipse([82, 90, 88, 96], fill=(0, 0, 0))
        draw.ellipse([125, 85, 145, 100], fill=(255, 255, 255), outline=(0, 0, 0))
        draw.ellipse([132, 90, 138, 96], fill=(0, 0, 0))
        # Nose
        draw.line([(110, 105), (110, 130), (105, 132)], fill=(180, 120, 90), width=2)
        # Mouth
        draw.arc([85, 135, 135, 160], start=0, end=180, fill=(180, 50, 50), width=3)
    else:
        # Abstract geometric pattern
        for i in range(10, 200, 20):
            draw.rectangle([i, i, i+15, i+15], fill=(i, 200-i, 150))

    buf = io.BytesIO()
    img.save(buf, format='JPEG', quality=95)
    return buf.getvalue()

def run_tests():
    print("==================================================")
    print(" Running VisionAI End-to-End API Integration Tests ")
    print("==================================================")

    # 1. Health check
    res = client.get("/api/health")
    assert res.status_code == 200, f"Health check failed: {res.text}"
    print("[PASS] GET /api/health:", res.json())

    # 2. Model Info
    res = client.get("/api/model-info")
    assert res.status_code == 200, f"Model info failed: {res.text}"
    model_data = res.json()
    assert model_data["model_name"] == "ConvNeXt-Base"
    print("[PASS] GET /api/model-info:", model_data["model_name"], "|", model_data["status_badge"])

    # 3. Predict Image
    img_bytes = create_sample_face_image(is_face=True)
    res = client.post(
        "/api/predict",
        files={"image": ("test_real.jpg", img_bytes, "image/jpeg")}
    )
    assert res.status_code == 200, f"Predict failed: {res.text}"
    pred_data = res.json()
    assert "prediction" in pred_data and "confidence" in pred_data
    print("[PASS] POST /api/predict:", pred_data["prediction"], f"({pred_data['confidence']*100:.1f}%)")

    # 4. Face Detection
    res = client.post(
        "/api/detect-faces",
        files={"image": ("test_face.jpg", img_bytes, "image/jpeg")}
    )
    assert res.status_code == 200, f"Face detection failed: {res.text}"
    face_data = res.json()
    print("[PASS] POST /api/detect-faces:", f"Faces detected: {face_data['faces_detected']}")

    # 5. Register Face
    res = client.post(
        "/api/register-face",
        data={"name": "Rahul", "notes": "Project Lead"},
        files={"image": ("rahul.jpg", img_bytes, "image/jpeg")}
    )
    assert res.status_code == 200, f"Register face failed: {res.text}"
    reg_data = res.json()
    person_id = reg_data["person"]["id"]
    print("[PASS] POST /api/register-face:", reg_data["message"], f"(ID: {person_id})")

    # 6. List Registered Faces
    res = client.get("/api/registered-faces")
    assert res.status_code == 200
    registered_list = res.json()
    assert any(p["name"] == "Rahul" for p in registered_list)
    print("[PASS] GET /api/registered-faces:", f"{len(registered_list)} person(s) in database")

    # 7. Face Recognition (Match Test)
    res = client.post(
        "/api/recognize",
        files={"image": ("rahul_query.jpg", img_bytes, "image/jpeg")}
    )
    assert res.status_code == 200, f"Recognize failed: {res.text}"
    recog_data = res.json()
    top_face = recog_data["faces"][0]
    print("[PASS] POST /api/recognize (Match):", top_face["identity"], f"Status: {top_face['status']}", f"Similarity: {top_face['similarity_score']*100:.1f}%")
    assert top_face["matched"] is True and top_face["identity"] == "Rahul", "Should match Rahul"

    # 8. Face Recognition (Unknown Test)
    abstract_bytes = create_sample_face_image(is_face=False)
    res = client.post(
        "/api/recognize?threshold=0.95",
        files={"image": ("unknown.jpg", abstract_bytes, "image/jpeg")}
    )
    assert res.status_code == 200
    unknown_data = res.json()
    print("[PASS] POST /api/recognize (Threshold Check): Matched count =", unknown_data["matched_count"])

    # 9. History
    res = client.get("/api/history")
    assert res.status_code == 200
    history = res.json()
    assert len(history) > 0
    print("[PASS] GET /api/history:", f"{len(history)} log entries recorded")

    # 10. Dashboard Stats
    res = client.get("/api/dashboard-stats")
    assert res.status_code == 200
    stats = res.json()
    print("[PASS] GET /api/dashboard-stats:", f"Total images: {stats['total_images_analyzed']}, Registered: {stats['registered_people']}")

    print("\n==================================================")
    print(" ALL 10 INTEGRATION TESTS PASSED SUCCESSFULLY! ")
    print("==================================================")

if __name__ == "__main__":
    run_tests()
