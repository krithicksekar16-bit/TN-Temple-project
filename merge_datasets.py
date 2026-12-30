"""
Tamil Nadu Temple Dataset Merger
=================================
Merges new image dataset with existing temple_dataset for CNN retraining.

HOW TO USE:
  1. Set ORIGINAL_DATASET path to your extracted original dataset folder
  2. Set NEW_DATASET path to your extracted new dataset folder
  3. Run:  python merge_datasets.py
  4. Upload the resulting merged_temple_dataset.zip to Google Colab
"""

import os
import shutil
import glob
import zipfile

# ============================================================
# CONFIGURE THESE PATHS BEFORE RUNNING
# ============================================================
ORIGINAL_DATASET = "original_dataset"       # Extracted original Temple_dataset folder
NEW_DATASET      = "new_dataset_extracted"  # Extracted new dataset folder
MERGED_DATASET   = "merged_dataset"         # Output merged combined dataset
OUTPUT_ZIP       = "merged_temple_dataset.zip"  # Zip to upload to Colab
# ============================================================


def extract_if_zip(zip_path, extract_to):
    if os.path.exists(extract_to):
        print(f"  Folder '{extract_to}' already exists - skipping extraction.")
        return
    if os.path.isfile(zip_path):
        print(f"  Extracting '{zip_path}' to '{extract_to}' ...")
        with zipfile.ZipFile(zip_path, 'r') as zf:
            zf.extractall(extract_to)
        print(f"  Extracted successfully.")
    else:
        print(f"  '{zip_path}' not found. Ensure folder '{extract_to}' exists manually.")


def merge_datasets(original_dir, new_dir, merged_dir):
    os.makedirs(merged_dir, exist_ok=True)

    print("\n Copying original dataset...")
    if not os.path.isdir(original_dir):
        print(f"  ERROR: Original dataset folder '{original_dir}' not found!")
        return False

    for class_folder in sorted(os.listdir(original_dir)):
        src = os.path.join(original_dir, class_folder)
        if not os.path.isdir(src):
            continue
        dst = os.path.join(merged_dir, class_folder)
        os.makedirs(dst, exist_ok=True)
        for img_path in glob.glob(os.path.join(src, "*")):
            if os.path.isfile(img_path):
                shutil.copy2(img_path, dst)
        print(f"  {class_folder:25s} -> {len(os.listdir(dst)):4d} images copied")

    print("\n Merging new dataset...")
    if not os.path.isdir(new_dir):
        print(f"  ERROR: New dataset folder '{new_dir}' not found!")
        return False

    new_classes = []
    for class_folder in sorted(os.listdir(new_dir)):
        src = os.path.join(new_dir, class_folder)
        if not os.path.isdir(src):
            continue
        dst = os.path.join(merged_dir, class_folder)
        os.makedirs(dst, exist_ok=True)
        existing_count = len(os.listdir(dst))

        added = 0
        for img_path in glob.glob(os.path.join(src, "*")):
            if not os.path.isfile(img_path):
                continue
            new_name = f"new_{added:04d}_{os.path.basename(img_path)}"
            shutil.copy2(img_path, os.path.join(dst, new_name))
            added += 1

        total = len(os.listdir(dst))
        label = "(existing class)" if existing_count > 0 else "(NEW class)"
        if existing_count == 0:
            new_classes.append(class_folder)
        print(f"  {class_folder:25s} -> added {added:4d} | total: {total:4d}  {label}")

    return new_classes


def print_summary(merged_dir, new_classes):
    print("\n" + "="*55)
    print("FINAL MERGED DATASET SUMMARY")
    print("="*55)
    total_images = 0
    for class_folder in sorted(os.listdir(merged_dir)):
        path = os.path.join(merged_dir, class_folder)
        if os.path.isdir(path):
            count = len([f for f in os.listdir(path) if os.path.isfile(os.path.join(path, f))])
            total_images += count
            tag = " <- NEW CLASS" if class_folder in new_classes else ""
            print(f"  {class_folder:25s}: {count:4d} images{tag}")
    class_count = len([d for d in os.listdir(merged_dir) if os.path.isdir(os.path.join(merged_dir, d))])
    print(f"\n  Total Classes : {class_count}")
    print(f"  Total Images  : {total_images}")
    print("="*55)

    if new_classes:
        print("\nNEW CLASSES DETECTED - Update these files:")
        for cls in new_classes:
            print(f"   -> '{cls}'")
        print("   1. temple_classes.json")
        print("   2. DYNASTY_TEMPLES in cnn_service.py\n")


def create_zip(merged_dir, output_zip):
    print(f"\n Creating zip: {output_zip} ...")
    with zipfile.ZipFile(output_zip, 'w', zipfile.ZIP_DEFLATED) as zf:
        for root, dirs, files in os.walk(merged_dir):
            for file in files:
                file_path = os.path.join(root, file)
                arcname = os.path.relpath(file_path, merged_dir)
                zf.write(file_path, arcname)
    size_mb = os.path.getsize(output_zip) / (1024 * 1024)
    print(f"  Created: {output_zip}  ({size_mb:.1f} MB)")
    print(f"\nNext Step: Upload '{output_zip}' to Google Colab and run TN_Temple_CNN_Training.ipynb")


if __name__ == "__main__":
    print("Tamil Nadu Temple Dataset Merger")
    print("="*55)

    # Auto-extract original dataset
    extract_if_zip("Temple_dataset.zip/Temple_dataset.zip", ORIGINAL_DATASET)
    # Uncomment and update with your new dataset zip name:
    # extract_if_zip("new_dataset.zip", NEW_DATASET)

    new_classes = merge_datasets(ORIGINAL_DATASET, NEW_DATASET, MERGED_DATASET)

    if new_classes is not False:
        print_summary(MERGED_DATASET, new_classes or [])
        create_zip(MERGED_DATASET, OUTPUT_ZIP)
