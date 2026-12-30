import os
import zipfile

with zipfile.ZipFile(r"Temple_dataset.zip\Temple_dataset.zip", 'r') as zf:
    raw_files = [n for n in zf.namelist() if 'raw/' in n.replace('\\', '/')]
    folders = {}
    for f in raw_files:
        parts = f.replace('\\', '/').split('/')
        if len(parts) >= 3 and parts[1]:
            folder = parts[1]
            folders[folder] = folders.get(folder, 0) + 1

    print(f"Total raw folders: {len(folders)}")
    for f, c in sorted(folders.items()):
        print(f"{f:35s}: {c} images")
