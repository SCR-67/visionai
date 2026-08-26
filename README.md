# VisionAI - AI Image Detection and Face Recognition using ConvNeXt-Base

A modern, full-stack AI/computer-vision web application for image classification (authenticity analysis) and face recognition, built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, **Python**, **FastAPI**, **ConvNeXt-Base**, **OpenCV**, and **SQLite**.

---

## 🌟 Features Overview

1. **Home Page (`/`)**:
   - Modern dark futuristic AI dashboard design with interactive feature cards and pipeline summary.
2. **Image Analyzer (`/analyze`)**:
   - Drag-and-drop / file browser for JPG, JPEG, PNG, and WEBP.
   - Classification with **ConvNeXt-Base** (REAL vs FAKE) with animated radial confidence meter, execution timing, and probability distribution.
   - Multi-scale face detection overlay with bounding boxes and confidence badges.
3. **Face Recognition (`/recognition`)**:
   - Detects faces, extracts 128-dimensional biometric feature embeddings, and performs cosine distance matching against enrolled identities.
   - Live similarity threshold adjustment (40% to 90%).
4. **Register Face (`/register`)**:
   - Enroll new people with photo and name into the SQLite database.
   - Gallery roster of enrolled identities with deletion confirmation.
5. **Analytics Dashboard (`/dashboard`)**:
   - Real-time statistics: Total Images Analyzed, Faces Detected, Registered People, Average Confidence.
   - Interactive charts: Real vs Fake distribution, analysis timeline, and confidence histogram.
6. **Analysis History (`/history`)**:
   - Searchable, filterable log of all previous inferences with thumbnail previews, detailed inspection modal, and deletion tools.
7. **Model Architecture & Guide (`/model`)**:
   - Comprehensive explanation of ConvNeXt-Base (7x7 depthwise convolutions, inverted bottlenecks, LayerNorm, GELU), transfer learning mechanics, and biometric embedding pipelines.
8. **Settings & Health (`/settings`)**:
   - Live backend connectivity monitor, face matching tolerance slider, and storage configuration.

---

## 🛠 Technology Stack

- **Frontend**:
  - React 18
  - TypeScript
  - Vite
  - Tailwind CSS
  - Lucide React Icons
  - Recharts
- **Backend**:
  - Python 3.11+
  - FastAPI & Uvicorn
  - OpenCV (`cv2`) & Pillow
  - NumPy & SciPy
  - SQLAlchemy & SQLite

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js**: v18+ (v22 tested)
- **Python**: v3.11+

---

### Step 1: Start the Backend (FastAPI)

1. Open a terminal and navigate to the `backend/` directory:
   ```bash
   cd backend
   ```

2. Activate the virtual environment:
   - **Windows (PowerShell)**:
     ```powershell
     .\venv\Scripts\Activate.ps1
     ```
   - **Windows (CMD)**:
     ```cmd
     .\venv\Scripts\activate.bat
     ```
   - **Linux / macOS**:
     ```bash
     source venv/bin/activate
     ```

3. Run the FastAPI server with Uvicorn:
   ```bash
   uvicorn main:app --host 0.0.0.0 --port 8000 --reload
   ```

4. The backend will be available at:
   - **API Base**: `http://localhost:8000`
   - **Interactive Swagger Docs**: `http://localhost:8000/docs`
   - **Health Check**: `http://localhost:8000/api/health`

---

### Step 2: Start the Frontend (React + Vite)

1. Open a second terminal and navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```

2. Start the Vite development server:
   ```bash
   npm run dev
   ```

3. Open your browser and navigate to:
   ```
   http://localhost:5173
   ```

---

## 🧠 ConvNeXt-Base Model Integration Guide

The application is architecturally prepared for your custom-trained ConvNeXt-Base model.

### Where to Place Your Model Weights:
Place your fine-tuned `.keras` or `.h5` model file in:
```
backend/models_weights/convnext_base_model.keras
```

### How the Model Loader Operates:
1. **Custom Model Found**:
   - The backend automatically detects and loads your trained ConvNeXt-Base model.
   - Predictions on `/api/predict` use your model's forward pass outputs.
   - The UI status badge dynamically displays: **`ConvNeXt-Base Active (Loaded Trained Weights)`**.
2. **Demo Mode (No Weights File)**:
   - If the model file is not yet present, the system runs in **Demo Mode**.
   - It performs deterministic frequency-domain and spatial gradient analysis.
   - The UI transparently indicates: **`Demo Mode — AI model not connected`**.

### Reloading Weights Without Restarting:
After placing your model file, simply click **"Reload Weights"** in the **Model Info** or **Settings** page in the web app!

---

## 📡 REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | System health check |
| `POST` | `/api/predict` | Image classification (REAL vs FAKE) with ConvNeXt-Base |
| `POST` | `/api/detect-faces` | Detect multi-scale facial bounding boxes `(x, y, w, h)` |
| `POST` | `/api/recognize` | Face recognition & cosine similarity matching |
| `POST` | `/api/register-face` | Enroll person name and extract 128-d feature embeddings |
| `GET` | `/api/registered-faces` | List all enrolled people |
| `DELETE` | `/api/registered-faces/{id}` | Delete enrolled person and stored photo |
| `GET` | `/api/history` | Retrieve past analysis logs |
| `DELETE` | `/api/history/{id}` | Delete specific log entry |
| `DELETE` | `/api/history` | Clear all analysis logs |
| `GET` | `/api/dashboard-stats` | Aggregate metrics and chart distribution data |
| `GET` | `/api/model-info` | ConvNeXt-Base specs and current weight status |
| `POST` | `/api/model/reload` | Scan directory and reload model weights |

---

## 📂 Project Directory Structure

```
visionai/
├── backend/
│   ├── main.py                     # FastAPI application entrypoint & routing mounts
│   ├── config.py                   # App configuration, paths, and thresholds
│   ├── test_integration.py         # Full automated test suite
│   ├── requirements.txt            # Python dependencies
│   ├── database/
│   │   ├── database.py             # SQLAlchemy SQLite engine & session
│   │   ├── models.py               # RegisteredPerson & AnalysisLog ORM models
│   │   └── visionai.db             # SQLite database file
│   ├── models/
│   │   ├── convnext_model.py       # ConvNeXt-Base manager, weight loader & demo engine
│   │   └── face_model.py           # OpenCV Haar/DNN face detector & 128-d embedding extractor
│   ├── services/
│   │   ├── prediction_service.py   # Image classification inference & logging
│   │   ├── face_detection_service.py # Face detection & coordinates normalization
│   │   ├── face_recognition_service.py # Cosine distance biometric matching
│   │   └── history_service.py      # History logging & dashboard statistics calculation
│   ├── routes/
│   │   ├── prediction.py           # /api/predict
│   │   ├── face_detection.py       # /api/detect-faces
│   │   ├── face_recognition.py     # /api/recognize
│   │   ├── registration.py         # /api/register-face
│   │   ├── history.py              # /api/history
│   │   ├── dashboard.py            # /api/dashboard-stats
│   │   └── model_info.py           # /api/model-info
│   ├── utils/
│   │   └── image_processing.py     # PIL/OpenCV conversion, cropping, base64 thumbnails
│   ├── models_weights/
│   │   ├── README.md               # Weight placement guide
│   │   └── (convnext_base_model.keras) # Target location for your trained model
│   └── uploads/
│       └── registered_faces/       # Saved enrolled face photos
├── frontend/
│   ├── package.json
│   ├── vite.config.ts              # Vite config with /api & /uploads proxy
│   ├── tailwind.config.js          # Dark futuristic theme config
│   ├── tsconfig.json
│   └── src/
│       ├── main.tsx                # React entrypoint
│       ├── App.tsx                 # Root layout & route switcher
│       ├── index.css               # Glassmorphic utilities & animations
│       ├── types/index.ts          # TypeScript interfaces
│       ├── services/api.ts         # Typed REST client
│       ├── context/NotificationContext.tsx # Toast alerts context
│       ├── components/             # Reusable UI components
│       │   ├── Sidebar.tsx
│       │   ├── Navbar.tsx
│       │   ├── ImageUploader.tsx
│       │   ├── ConfidenceMeter.tsx
│       │   ├── FaceBoundingBoxOverlay.tsx
│       │   ├── FaceCard.tsx
│       │   ├── Toast.tsx
│       │   └── Modal.tsx
│       └── pages/                  # Main views
│           ├── Home.tsx
│           ├── Analyze.tsx
│           ├── Recognition.tsx
│           ├── RegisterFace.tsx
│           ├── Dashboard.tsx
│           ├── History.tsx
│           ├── ModelInfo.tsx
│           └── Settings.tsx
└── README.md
```
