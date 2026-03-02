import json

file_path = 'package.json'

with open(file_path, 'r', encoding='utf-8') as f:
    data = json.load(f)

# نقل dependencies إلى devDependencies
if 'dependencies' in data:
    if 'devDependencies' not in data:
        data['devDependencies'] = {}
    
    # دمج المكتبات
    for pkg, ver in data['dependencies'].items():
        if pkg not in data['devDependencies']:
            data['devDependencies'][pkg] = ver
    
    # تفريغ dependencies (نحتفظ بها فارغة أو نحذفها)
    # الإلكترون بيلدر بيبص هنا عشان يحط ملفات في الـ exe، إحنا مش عايزين حاجة غير الملفات الأساسية
    data['dependencies'] = {}

# حفظ الملف
with open(file_path, 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=4)

print("Successfully moved dependencies to devDependencies.")
