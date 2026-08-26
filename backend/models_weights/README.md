# VisionAI - ConvNeXt-Base Model Weights Directory

This directory is designated for your trained **ConvNeXt-Base** model weight files.

## Supported Model File Formats

Place your trained model file directly into this folder with any of the following filenames:

1. **`convnext_base_model.keras`** *(Recommended Keras 3 format)*
2. **`convnext_base_model.h5`** *(Legacy HDF5 format)*

---

## How It Works

1. **When your model file is present (`convnext_base_model.keras`)**:
   - The backend automatically detects and loads your trained ConvNeXt-Base network.
   - Predictions on `/api/predict` use your model's weights and forward pass outputs.
   - The UI status badge updates from **Demo Mode** to **Loaded Trained Weights**.

2. **When no weights file is present**:
   - The backend runs seamlessly in **Demo Mode**.
   - The UI explicitly displays: `Demo Mode — AI model not connected`.
   - Realistic computer-vision frequency and feature analysis is used to demonstrate the full application workflow.

---

## How to Save your ConvNeXt-Base Model in Keras/TensorFlow

In your Python training notebook or script, save your fine-tuned model like this:

```python
import tensorflow as tf
from tensorflow.keras import layers, models

# Example saving after transfer learning fine-tuning:
# base_model = tf.keras.applications.ConvNeXtBase(weights='imagenet', include_top=False, input_shape=(224, 224, 3))
# ... your custom head ...
# model.fit(train_dataset, ...)

# Save model:
model.save("backend/models_weights/convnext_base_model.keras")
```

Once placed, click **"Reload Weights"** in the VisionAI Model Info / Settings page, or restart the FastAPI server.
