import re
import zipfile

with open('src/lib/templeData.js', encoding='utf-8') as f:
    text = f.read()

ids = re.findall(r'id:\s*["\']([^"\']+)["\']', text)
print(f"Total temples in templeData.js: {len(ids)}")
for i, tid in enumerate(ids):
    print(f"{i+1}. {tid}")

print("\n--- Inspecting Temple_dataset.zip ---")
with zipfile.ZipFile('Temple_dataset.zip', 'r') as z:
    names = z.namelist()
    folders = set()
    for n in names:
        parts = n.replace('\\', '/').split('/')
        if 'raw/' in n.replace('\\', '/'):
            idx = parts.index('raw') if 'raw' in parts else -1
            if idx != -1 and len(parts) > idx + 1 and parts[idx+1]:
                folders.add(parts[idx+1])
    print(f"Total raw temple folders in zip: {len(folders)}")
    print("Folders:", sorted(list(folders)))
