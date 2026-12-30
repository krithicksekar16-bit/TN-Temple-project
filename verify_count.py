import re

with open("src/lib/templeData.js", "r", encoding="utf-8") as f:
    text = f.read()

ids = re.findall(r'id:\s*["\']([^"\']+)["\']', text)
print(f"Total temples in templeData.js: {len(ids)}")
for i, tid in enumerate(ids):
    print(f"{i+1:2d}. {tid}")
