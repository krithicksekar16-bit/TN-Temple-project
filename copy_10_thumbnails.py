import os
import shutil
import glob

# Destination folder: static/
os.makedirs("static", exist_ok=True)

# 1. Copy generated images from artifacts folder
artifact_dir = r"C:\Users\gokul\.gemini\antigravity-ide\brain\b1ba5c00-ee33-4a5b-a3b8-b607316e9f7d"

generated_mappings = {
    "airavatesvara_temple": "static/darasuram_airavatesvara.jpg",
    "gangaikonda_temple": "static/gangaikonda_cholapuram.jpg",
    "jambukeswarar_temple": "static/trichy_jambukeswarar.jpg",
    "nellaiappar_temple": "static/tirunelveli_nellaiappar.jpg",
    "thiyagaraja_temple": "static/tiruvarur_thiyagaraja.jpg",
}

for prefix, dst in generated_mappings.items():
    matches = glob.glob(os.path.join(artifact_dir, f"{prefix}_*.jpg"))
    if matches:
        # Get latest
        latest = sorted(matches)[-1]
        shutil.copy2(latest, dst)
        print(f"[COPIED GEN] {latest} -> {dst}")
    else:
        print(f"[NOT FOUND GEN] {prefix}")

# 2. Copy dataset images for temples in dataset
dataset_mappings = {
    "cuddalore-nataraja": "static/cuddalore_nataraja.jpg",
    "cuddalore-sirkazhi": "static/sirkazhi_sattainathar.jpg",
    "dindigul-palani-murugan": "static/dindigul_palani_murugan.jpg",
    "chennai-ashtalakshmi": "static/chennai_ashtalakshmi.jpg",
    "chennai-marundeeswarar": "static/chennai_marundeeswarar.jpg",
}

for tid, dst in dataset_mappings.items():
    src_folder = os.path.join("temple_specific_dataset", tid)
    if os.path.exists(src_folder):
        imgs = [f for f in os.listdir(src_folder) if f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp'))]
        if imgs:
            src_img = os.path.join(src_folder, imgs[0])
            shutil.copy2(src_img, dst)
            print(f"[COPIED DATASET] {src_img} -> {dst}")
        else:
            print(f"[WARN] No images in {src_folder}")
    else:
        print(f"[MISSING] {src_folder}")
