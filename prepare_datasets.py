"""
Tamil Nadu Temple — Smart Dataset Preparer
==========================================
Reads Temple_dataset.zip and produces TWO ready-to-train datasets:

  MODEL 1 (Dynasty)  → dynasty_dataset.zip
      5 classes: Nayak, Pallava, Pandya, Vijayanagara, Chola
      Merges existing labelled images + raw images mapped to dynasties

  MODEL 2 (Specific Temple) → temple_dataset.zip
      41 classes: one folder per specific temple (e.g. kancheepuram-kailasanathar)
      Only uses raw images (enough for temple-level recognition)

HOW TO USE:
  1. Make sure Temple_dataset.zip/Temple_dataset.zip is in this folder
  2. Run:  python prepare_datasets.py
  3. Upload dynasty_dataset.zip OR temple_dataset.zip to Google Colab
     and run TN_Temple_CNN_Training.ipynb for each model
"""

import os
import zipfile
import shutil
import json

# ─────────────────────────────────────────────
# DYNASTY MAPPING for raw temple images
# Each raw temple folder → which dynasty it belongs to
# ─────────────────────────────────────────────
DYNASTY_MAP = {
    # CHOLA temples (stone carvings, vimana towers, Dravidian style)
    "ariyalur-sendurai-shiva":         "Chola",
    "ariyalur-thirumanancheri":        "Chola",
    "cuddalore-nataraja":              "Chola",
    "cuddalore-sirkazhi":              "Chola",
    "thanjavur-brihadisvara":          "Chola",
    "thanjavur-swamimalai":            "Chola",
    "thanjavur-thiruvaiyaru":          "Chola",
    "trichy-ranganathaswamy":          "Chola",
    "erode-bhavani-sangameswarar":     "Chola",
    "mayiladuthurai-sirkazhi":         "Chola",
    "tiruvallur-veeraraghava":         "Chola",

    # PALLAVA temples (rock-cut, shore temple style, Mahabalipuram)
    "chengalpattu-pancha-rathas":      "Pallava",
    "chengalpattu-shore-temple":       "Pallava",
    "chengalpattu-sthalasayana":       "Pallava",
    "chengalpattu-mahishasura":        "Pallava",
    "kancheepuram-kailasanathar":      "Pallava",
    "kancheepuram-ekambareswarar":     "Pallava",
    "kancheepuram-ulagalanda":         "Pallava",

    # PANDYA temples (tall gopurams, south Tamil Nadu)
    "madurai-koodal-azhagar":          "Pandya",
    "ramanathapuram-ramanathaswamy":   "Pandya",
    "tenkasi-kasi-viswanathar":        "Pandya",
    "sivaganga-pillayarpatti":         "Pandya",
    "dindigul-palani-murugan":         "Pandya",
    "dindigul-kodaikanal-murugan":     "Pandya",

    # NAYAK temples (large mandapams, painted interiors)
    "chennai-kapaleeshwarar":          "Nayak",
    "chennai-parthasarathy":           "Nayak",
    "chennai-marundeeswarar":          "Nayak",
    "chennai-ashtalakshmi":            "Nayak",
    "chennai-vadapalani-murugan":      "Nayak",
    "kancheepuram-kamakshi":           "Nayak",
    "kancheepuram-varadharaja":        "Nayak",
    "coimbatore-perur":                "Nayak",
    "tiruvannamalai-arunachaleswarar": "Nayak",
    "tiruvannamalai-adi-annamalai":    "Nayak",

    # VIJAYANAGARA temples (pillared halls, yali columns)
    "coimbatore-eachanari":            "Vijayanagara",
    "coimbatore-marudamalai":          "Vijayanagara",
    "erode-chennimalai":               "Vijayanagara",
    "erode-thindal-murugan":           "Vijayanagara",
    "krishnagiri-fort-temple":         "Vijayanagara",
    "salem-sugavaneswarar":            "Vijayanagara",
    "vellore-sripuram":                "Vijayanagara",
}

ZIP_PATH       = r"Temple_dataset.zip\Temple_dataset.zip"
EXTRACT_DIR    = "temp_extracted"
DYNASTY_OUT    = "dynasty_dataset"
TEMPLE_OUT     = "temple_specific_dataset"
DYNASTY_ZIP    = "dynasty_dataset.zip"
TEMPLE_ZIP     = "temple_specific_dataset.zip"


def extract_zip():
    if os.path.exists(EXTRACT_DIR):
        shutil.rmtree(EXTRACT_DIR)
    print(f"📦 Extracting {ZIP_PATH} ...")
    with zipfile.ZipFile(ZIP_PATH, 'r') as zf:
        zf.extractall(EXTRACT_DIR)
    print("   ✅ Extracted.")


def build_dynasty_dataset():
    """Merge existing labelled folders + raw images mapped to dynasties."""
    print("\n🏰 Building Model 1 — DYNASTY Dataset ...")
    os.makedirs(DYNASTY_OUT, exist_ok=True)

    # Copy existing labelled classes
    existing_classes = ["Nayak", "Pallava", "Pandya", "Vijayanagara", "chola"]
    class_name_fix   = {"chola": "Chola"}   # normalize case

    for cls in existing_classes:
        src = os.path.join(EXTRACT_DIR, cls)
        fixed_name = class_name_fix.get(cls, cls)
        dst = os.path.join(DYNASTY_OUT, fixed_name)
        os.makedirs(dst, exist_ok=True)
        if os.path.isdir(src):
            for f in os.listdir(src):
                fp = os.path.join(src, f)
                if os.path.isfile(fp):
                    shutil.copy2(fp, dst)
            print(f"   ✅ {fixed_name:15s} (labelled): {len(os.listdir(dst))} images")

    # Map raw images to dynasties
    raw_dir = os.path.join(EXTRACT_DIR, "raw")
    added_raw = {cls: 0 for cls in ["Nayak", "Pallava", "Pandya", "Vijayanagara", "Chola"]}

    unmapped = []
    if os.path.isdir(raw_dir):
        for temple_folder in sorted(os.listdir(raw_dir)):
            temple_path = os.path.join(raw_dir, temple_folder)
            if not os.path.isdir(temple_path):
                continue
            dynasty = DYNASTY_MAP.get(temple_folder)
            if not dynasty:
                unmapped.append(temple_folder)
                continue
            dst = os.path.join(DYNASTY_OUT, dynasty)
            os.makedirs(dst, exist_ok=True)
            imgs = [f for f in os.listdir(temple_path) if os.path.isfile(os.path.join(temple_path, f))]
            for i, img in enumerate(imgs):
                new_name = f"raw_{temple_folder}_{i:04d}_{img}"
                shutil.copy2(os.path.join(temple_path, img), os.path.join(dst, new_name))
                added_raw[dynasty] += 1

    print("\n   📊 Dynasty Dataset Summary:")
    total = 0
    for dynasty in ["Nayak", "Pallava", "Pandya", "Vijayanagara", "Chola"]:
        path = os.path.join(DYNASTY_OUT, dynasty)
        count = len([f for f in os.listdir(path) if os.path.isfile(os.path.join(path, f))])
        total += count
        print(f"      {dynasty:15s}: {count:4d} images  (+{added_raw.get(dynasty, 0)} from raw)")
    print(f"      {'TOTAL':15s}: {total:4d} images")

    if unmapped:
        print(f"\n   ⚠️  {len(unmapped)} temples not mapped (skipped): {unmapped}")

    classes = ["Nayak", "Pallava", "Pandya", "Vijayanagara", "Chola"]
    with open("temple_classes_dynasty.json", "w") as f:
        json.dump(classes, f, indent=2)
    print("   💾 Saved: temple_classes_dynasty.json")


def build_temple_specific_dataset():
    """Create per-temple dataset from raw images (temples with >= 3 images only)."""
    print("\n🗺️  Building Model 2 — SPECIFIC TEMPLE Dataset ...")
    os.makedirs(TEMPLE_OUT, exist_ok=True)

    raw_dir = os.path.join(EXTRACT_DIR, "raw")
    if not os.path.isdir(raw_dir):
        print("   ❌ Raw folder not found!")
        return

    class_names = []
    skipped = []
    for temple_folder in sorted(os.listdir(raw_dir)):
        temple_path = os.path.join(raw_dir, temple_folder)
        if not os.path.isdir(temple_path):
            continue

        # Collect all images recursively (handles nested subfolders)
        all_imgs = []
        for root, dirs, files in os.walk(temple_path):
            for f in files:
                if f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp', '.bmp')):
                    all_imgs.append(os.path.join(root, f))

        if len(all_imgs) < 3:
            skipped.append(f"{temple_folder} ({len(all_imgs)} img)")
            continue

        dst = os.path.join(TEMPLE_OUT, temple_folder)
        os.makedirs(dst, exist_ok=True)
        for i, img_path in enumerate(all_imgs):
            ext = os.path.splitext(img_path)[1]
            shutil.copy2(img_path, os.path.join(dst, f"{i:04d}{ext}"))
        class_names.append(temple_folder)
        print(f"   ✅ {temple_folder:45s}: {len(all_imgs):4d} images")

    if skipped:
        print(f"\n   ⚠️  Skipped ({len(skipped)} temples with < 3 images): {skipped}")

    print(f"\n   📊 Total: {len(class_names)} temple classes")

    with open("temple_classes_specific.json", "w") as f:
        json.dump(class_names, f, indent=2)
    print("   💾 Saved: temple_classes_specific.json")


def create_zip(src_dir, output_zip):
    print(f"\n📦 Zipping {src_dir} → {output_zip} ...")
    with zipfile.ZipFile(output_zip, 'w', zipfile.ZIP_DEFLATED) as zf:
        for root, dirs, files in os.walk(src_dir):
            for file in files:
                fp = os.path.join(root, file)
                arcname = os.path.relpath(fp, src_dir)
                zf.write(fp, arcname)
    size = os.path.getsize(output_zip) / (1024 * 1024)
    print(f"   ✅ Done: {output_zip} ({size:.1f} MB)")


def cleanup():
    if os.path.exists(EXTRACT_DIR):
        shutil.rmtree(EXTRACT_DIR)
        print("\n🧹 Cleaned up temp files.")


if __name__ == "__main__":
    print("=" * 60)
    print("  Tamil Nadu Temple — Smart Dataset Preparer")
    print("=" * 60)

    extract_zip()
    build_dynasty_dataset()
    build_temple_specific_dataset()

    print("\n" + "=" * 60)
    print("  Creating upload-ready ZIP files ...")
    print("=" * 60)
    create_zip(DYNASTY_OUT, DYNASTY_ZIP)
    create_zip(TEMPLE_OUT, TEMPLE_ZIP)
    cleanup()

    print("\n" + "=" * 60)
    print("  ✅ ALL DONE!")
    print("=" * 60)
    print(f"""
  Two datasets created:

  1️⃣  DYNASTY MODEL (5 classes)
     Upload: dynasty_dataset.zip → Google Colab
     Classes file: temple_classes_dynasty.json
     Notebook: TN_Temple_CNN_Training.ipynb

  2️⃣  SPECIFIC TEMPLE MODEL (41 classes)
     Upload: temple_specific_dataset.zip → Google Colab
     Classes file: temple_classes_specific.json
     Notebook: TN_Temple_CNN_Training.ipynb
     (Edit dataset_dir to point to extracted folder)

  After training, download and deploy:
     model_files/trained_temple_cnn_model/
    """)
