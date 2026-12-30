"""
Tamil Nadu Temple CNN Inference Microservice
Loads the trained MobileNetV2 / CNN architecture model and predicts temple dynasty class and temple details.
"""

from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import tensorflow as tf
import numpy as np
from PIL import Image
import io
import os
import json

app = FastAPI(title="Tamil Nadu Temple CNN Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# 1. Load Temple Architecture / Dynasty Class Labels
CLASSES_FILE = "model_files/trained_temple_cnn_model/temple_classes.json"
if not os.path.exists(CLASSES_FILE):
    CLASSES_FILE = "temple_classes.json"

if os.path.exists(CLASSES_FILE):
    with open(CLASSES_FILE, "r") as f:
        TEMPLE_CLASSES = json.load(f)
else:
    # Default 5-class architecture dynasty model
    TEMPLE_CLASSES = ["Nayak", "Pallava", "Pandya", "Vijayanagara", "Chola"]

# Dynasty to Notable Temples mapping
DYNASTY_TEMPLES = {
    "chola": "thanjavur-brihadisvara",
    "pallava": "mahabalipuram-shore-temple",
    "pandya": "madurai-meenakshi",
    "nayak": "madurai-meenakshi",
    "vijayanagara": "vellore-jalakandeswarar"
}

# 2. Load SavedModel
MODEL_DIR = "model_files/trained_temple_cnn_model"
model = None
infer = None
output_dim = len(TEMPLE_CLASSES)

if os.path.exists(MODEL_DIR):
    try:
        model = tf.saved_model.load(MODEL_DIR)
        infer = model.signatures.get("serving_default")
        # Detect model output dimension
        if infer:
            out_spec = list(infer.structured_outputs.values())[0]
            if len(out_spec.shape) >= 2 and out_spec.shape[-1] is not None:
                output_dim = int(out_spec.shape[-1])
        print(f"[SUCCESS] Trained Temple CNN model loaded successfully! Output classes: {output_dim}")
    except Exception as e:
        print(f"[ERROR] Error loading SavedModel: {e}")

@app.get("/")
def health():
    return {
        "status": "ok", 
        "classes": TEMPLE_CLASSES[:output_dim], 
        "modelLoaded": infer is not None,
        "outputDim": output_dim
    }

@app.post("/predict")
async def predict_temple(file: UploadFile = File(...)):
    if infer is None:
        return {"error": "CNN model not loaded", "confidence": 0, "templeId": None, "dynasty": None}

    try:
        contents = await file.read()
        image = Image.open(io.BytesIO(contents)).convert("RGB").resize((224, 224))
        
        # Preprocessing: Apply MobileNetV2 preprocessing
        img_array = tf.keras.utils.img_to_array(image)
        img_array = tf.keras.applications.mobilenet_v2.preprocess_input(img_array)
        img_tensor = tf.convert_to_tensor(np.expand_dims(img_array, axis=0), dtype=tf.float32)

        # Run CNN inference
        output = infer(img_tensor)
        predictions = list(output.values())[0].numpy()[0]

        best_index = int(np.argmax(predictions))
        confidence = float(predictions[best_index])
        
        active_classes = TEMPLE_CLASSES[:len(predictions)]
        predicted_class = active_classes[best_index] if best_index < len(active_classes) else f"Class_{best_index}"
        
        # Map dynasty to representative temple ID if applicable
        predicted_key = predicted_class.lower().strip()
        temple_id = DYNASTY_TEMPLES.get(predicted_key, predicted_class)

        # Format probability breakdown
        probabilities = {
            cls_name: round(float(predictions[i]), 4)
            for i, cls_name in enumerate(active_classes)
        }

        print(f"\n--- CNN Prediction: {predicted_class} ({confidence*100:.2f}%) ---")
        for cls_name, prob in probabilities.items():
            print(f"  {cls_name}: {prob*100:.2f}%")
        print("-------------------------------------------\n")

        return {
            "templeId": temple_id,
            "dynasty": predicted_class,
            "confidence": round(confidence, 2),
            "probabilities": probabilities
        }
    except Exception as e:
        print(f"[ERROR in prediction]: {e}")
        return {"error": str(e), "confidence": 0, "templeId": None, "dynasty": None}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
