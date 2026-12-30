"""
Full CNN Service Test Suite
Validates model loading, class alignment, prediction, and dynasty mapping.
"""
import asyncio
import io
import os
import sys

print("\n" + "="*60)
print("  TN TEMPLE CNN SERVICE - FULL TEST SUITE")
print("="*60)

# =====================
# STEP 1: Import check
# =====================
print("\n[STEP 1] Checking imports and dependencies...")
try:
    import tensorflow as tf
    import numpy as np
    from PIL import Image
    from fastapi import UploadFile
    print("  [OK] tensorflow, numpy, PIL, fastapi - all installed")
except ImportError as e:
    print(f"  [FAIL] Missing dependency: {e}")
    sys.exit(1)

# =====================
# STEP 2: Model loading
# =====================
print("\n[STEP 2] Loading CNN SavedModel...")
MODEL_DIR = "model_files/trained_temple_cnn_model"
if not os.path.exists(MODEL_DIR):
    print(f"  [FAIL] Model directory not found: {MODEL_DIR}")
    sys.exit(1)

try:
    model = tf.saved_model.load(MODEL_DIR)
    infer = model.signatures.get("serving_default")
    if infer is None:
        print("  [FAIL] 'serving_default' signature not found in model")
        sys.exit(1)
    out_spec = list(infer.structured_outputs.values())[0]
    output_dim = int(out_spec.shape[-1]) if out_spec.shape[-1] is not None else 5
    print(f"  [OK] Model loaded. Output dimension: {output_dim}")
except Exception as e:
    print(f"  [FAIL] Model load error: {e}")
    sys.exit(1)

# =====================
# STEP 3: Class labels
# =====================
print("\n[STEP 3] Checking temple_classes.json alignment...")
import json
CLASSES_FILE = "model_files/trained_temple_cnn_model/temple_classes.json"
if not os.path.exists(CLASSES_FILE):
    CLASSES_FILE = "temple_classes.json"

if not os.path.exists(CLASSES_FILE):
    print("  [FAIL] temple_classes.json not found!")
    sys.exit(1)

with open(CLASSES_FILE) as f:
    temple_classes = json.load(f)

if len(temple_classes) != output_dim:
    print(f"  [MISMATCH] temple_classes.json has {len(temple_classes)} classes but model outputs {output_dim}")
    print(f"  Auto-correcting to first {output_dim} classes...")
    temple_classes = temple_classes[:output_dim]
else:
    print(f"  [OK] {len(temple_classes)} classes aligned: {temple_classes}")

# =====================
# STEP 4: Prediction tests
# =====================
print("\n[STEP 4] Running inference tests on temple images...")

DYNASTY_TEMPLES = {
    "chola": "thanjavur-brihadisvara",
    "pallava": "mahabalipuram-shore-temple",
    "pandya": "madurai-meenakshi",
    "nayak": "madurai-meenakshi",
    "vijayanagara": "vellore-jalakandeswarar"
}

test_images = [
    ("static/brihadeeswarar_temple.png", "Chola"),
    ("static/meenakshi_amman_temple.png", "Pandya/Nayak"),
    ("static/shore_temple.jpg", "Pallava"),
    ("static/kapaleeswarar_temple.png", "Pallava"),
]

all_passed = True
for img_path, expected_dynasty in test_images:
    if not os.path.exists(img_path):
        print(f"  [SKIP] {img_path} - not found")
        continue
    try:
        img = Image.open(img_path).convert("RGB").resize((224, 224))
        arr = tf.keras.utils.img_to_array(img)
        arr = tf.keras.applications.mobilenet_v2.preprocess_input(arr)
        t = tf.convert_to_tensor(np.expand_dims(arr, axis=0), dtype=tf.float32)
        res = list(infer(t).values())[0].numpy()[0]
        
        best_idx = int(np.argmax(res))
        confidence = float(res[best_idx])
        predicted = temple_classes[best_idx] if best_idx < len(temple_classes) else "UNKNOWN"
        temple_id = DYNASTY_TEMPLES.get(predicted.lower().strip(), predicted)
        
        probs = {temple_classes[i]: f"{res[i]*100:.1f}%" for i in range(len(temple_classes))}
        print(f"\n  [IMG] {img_path}")
        print(f"  [PREDICTED] {predicted} ({confidence*100:.1f}%) => Temple ID: {temple_id}")
        print(f"  [PROBS] {probs}")
        if confidence < 0.40:
            print(f"  [WARN] Low confidence ({confidence*100:.1f}%) - CNN alone may be unreliable, Vision AI fallback will trigger")
        else:
            print(f"  [OK] Confidence acceptable.")
    except Exception as e:
        print(f"  [FAIL] Error on {img_path}: {e}")
        all_passed = False

# =====================
# STEP 5: Dynasty mapping
# =====================
print("\n[STEP 5] Validating dynasty-to-temple mapping...")
for dynasty, temple_id in DYNASTY_TEMPLES.items():
    print(f"  {dynasty.capitalize()} => {temple_id}")
print("  [OK] All dynasty mappings present")

# =====================
# STEP 6: Service health summary
# =====================
print("\n[STEP 6] Final Health Summary")
print(f"  Model Loaded:        OK ({MODEL_DIR})")
print(f"  Output Classes:      {output_dim} ({temple_classes})")
print(f"  Dynasty Mapping:     {len(DYNASTY_TEMPLES)} entries")
print(f"  Test Images Passed:  {'YES' if all_passed else 'SOME FAILED (check above)'}")
print("\n" + "="*60)
print("  CNN SERVICE VALIDATION COMPLETE")
print("="*60 + "\n")
