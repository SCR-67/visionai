# 🌐 VisionAI — Complete Website Deployment Guide

This guide explains how to deploy **VisionAI** as a live, publicly accessible website on the internet for your college project presentation.

---

## 🏆 Option 1: 1-Click Deployment on Render.com (Recommended & Free)

Render allows you to deploy the full-stack application (React frontend + FastAPI backend + SQLite) together using Docker on their free tier.

### Step 1: Push your project to GitHub
1. Initialize git and commit the project:
   ```bash
   cd visionai
   git init
   git add .
   git commit -m "Initial commit for VisionAI fullstack deployment"
   ```
2. Create a new repository on [GitHub](https://github.com) (e.g. `visionai`).
3. Push your code:
   ```bash
   git remote add origin https://github.com/<YOUR-USERNAME>/visionai.git
   git branch -M main
   git push -u origin main
   ```

### Step 2: Create a Web Service on Render
1. Go to [render.com](https://render.com) and sign in with your GitHub account.
2. Click **"New +"** → **"Web Service"**.
3. Select your `visionai` GitHub repository.
4. Render will automatically detect the **`Dockerfile`**.
5. Set:
   - **Name**: `visionai-app` (or your preferred name)
   - **Region**: Oregon or Singapore (nearest to you)
   - **Branch**: `main`
   - **Instance Type**: **Free**
6. Click **"Create Web Service"**.
7. Render will build the React frontend, package the Python backend, and deploy your live website URL (e.g. `https://visionai-app.onrender.com`)!

---

## 🤗 Option 2: Deploy on Hugging Face Spaces (Ideal for AI Projects)

Hugging Face Spaces provides free hosting with public links and is well-regarded for machine learning/AI college projects.

1. Sign up on [huggingface.co](https://huggingface.co).
2. Go to **Spaces** → Click **"Create new Space"**.
3. Settings:
   - **Space Name**: `visionai`
   - **License**: MIT
   - **Space SDK**: **Docker** → **Blank**
4. Clone your space repository locally or push your files:
   ```bash
   git remote add space https://huggingface.co/spaces/<YOUR-USERNAME>/visionai
   git push space main
   ```
5. Hugging Face will build your `Dockerfile` and give you a public interactive web app link (`https://huggingface.co/spaces/<YOUR-USERNAME>/visionai`).

---

## ⚡ Option 3: Split Deployment (Vercel Frontend + Render Backend)

If you prefer lightning-fast CDN performance for the frontend:

### Part A: Deploy Backend to Render
1. In Render, create a Web Service pointing to your repo.
2. Under **Root Directory**, set `backend`.
3. **Build Command**: `pip install -r requirements.txt`
4. **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Note your backend URL (e.g., `https://visionai-api.onrender.com`).

### Part B: Deploy Frontend to Vercel
1. Go to [vercel.com](https://vercel.com) and import your repo.
2. Set **Root Directory** to `frontend`.
3. In **Environment Variables**, add:
   - **Key**: `VITE_API_URL`
   - **Value**: `https://visionai-api.onrender.com` (your Render backend URL)
4. Click **Deploy**. Vercel gives you an instant global URL (e.g. `https://visionai.vercel.app`).

---

## 📦 How to Deploy with Your Trained ConvNeXt-Base Model

If you have your trained `convnext_base_model.keras` weights:
1. Place `convnext_base_model.keras` inside `backend/models_weights/`.
2. Commit and push to GitHub (if using Git LFS for files >100MB, or download weights dynamically via Cloud Storage URL / Google Drive in startup).
3. The live deployment will automatically load and run your trained model.
