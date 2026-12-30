import json

with open('temple_classes_specific.json', 'r') as f:
    dataset_classes = json.load(f)

print(f"Total classes in dataset (temple_classes_specific.json): {len(dataset_classes)}")

import re
with open('src/lib/templeData.js', 'r', encoding='utf-8') as f:
    js_content = f.read()

existing_ids = set(re.findall(r'id:\s*["\']([^"\']+)["\']', js_content))
print(f"Total temples in templeData.js: {len(existing_ids)}")

# Find which dataset temples are NOT yet in templeData.js
missing_in_js = [t for t in dataset_classes if t not in existing_ids]
print(f"\nTemples in dataset but missing in templeData.js: {len(missing_in_js)}")
for i, t in enumerate(missing_in_js):
    print(f"  {i+1}. {t}")

# Check which temples in templeData.js are NOT in dataset_classes
missing_in_dataset = [t for t in existing_ids if t not in dataset_classes]
print(f"\nTemples in templeData.js but not in dataset_classes: {len(missing_in_dataset)}")
for i, t in enumerate(missing_in_dataset):
    print(f"  {i+1}. {t}")
