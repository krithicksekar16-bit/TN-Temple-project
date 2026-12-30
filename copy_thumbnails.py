import os
import shutil

# Map temple ID to static image
images_to_copy = [
    ("chennai-parthasarathy", "static/chennai_parthasarathy.jpg"),
    ("chennai-vadapalani-murugan", "static/chennai_vadapalani_murugan.jpg"),
    ("coimbatore-marudamalai", "static/coimbatore_marudamalai.jpg"),
    ("coimbatore-perur", "static/coimbatore_perur.jpg"),
    ("erode-bhavani-sangameswarar", "static/erode_bhavani_sangameswarar.jpg"),
    ("kancheepuram-kamakshi", "static/kancheepuram_kamakshi.jpg"),
    ("kancheepuram-varadharaja", "static/kancheepuram_varadharaja.jpg"),
    ("chengalpattu-pancha-rathas", "static/chengalpattu_pancha_rathas.jpg"),
    ("chengalpattu-sthalasayana", "static/chengalpattu_sthalasayana.jpg"),
    ("thanjavur-swamimalai", "static/thanjavur_swamimalai.jpg"),
    ("tiruvannamalai-arunachaleswarar", "static/tiruvannamalai_arunachaleswarar.jpg"),
    ("ariyalur-sendurai-shiva", "static/ariyalur_sendurai_shiva.jpg"),
    ("coimbatore-eachanari", "static/coimbatore_eachanari.jpg"),
    ("erode-chennimalai", "static/erode_chennimalai.jpg"),
    ("krishnagiri-fort-temple", "static/krishnagiri_fort_temple.jpg"),
]

for tid, dst in images_to_copy:
    src_folder = os.path.join("temple_specific_dataset", tid)
    if os.path.exists(src_folder):
        imgs = [f for f in os.listdir(src_folder) if f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp'))]
        if imgs:
            src_img = os.path.join(src_folder, imgs[0])
            shutil.copy2(src_img, dst)
            print(f"[COPIED] {src_img} -> {dst}")
        else:
            print(f"[WARN] No images in {src_folder}")
    else:
        print(f"[MISSING] {src_folder}")
