import os
import shutil

src_dir = r"C:\Users\bojja\OneDrive\Desktop\ar_backend\3D-model"
dest_dir = r"C:\Users\bojja\AndroidStudioProjects\MyApplication\app\src\main\res\raw"

mappings = {
    "modern__sofa.glb": "sofa.glb",
    "study_table.glb": "table.glb",
    "gaming_laptop.glb": "laptop.glb",
    "desk_lamp.glb": "lamp.glb"
}

for src_name, dest_name in mappings.items():
    src_path = os.path.join(src_dir, src_name)
    dest_path = os.path.join(dest_dir, dest_name)
    
    if os.path.exists(src_path):
        print(f"Copying {src_name} to {dest_name}...")
        shutil.copy(src_path, dest_path)
    else:
        print(f"File not found: {src_path}")

print("Done!")
