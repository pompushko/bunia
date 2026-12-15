#!/usr/bin/env python3
"""Пересоздаёт src/assets/*.b64 (квадратные мордочки 240x240) из фото в art/.
Нужен Pillow: pip3 install pillow. Рамки обрезки (left, top, right, bottom) подобраны под art/bunya.jpg и art/lizik.jpg;
если заменишь фото — поправь CROP.
"""
import base64, io, pathlib
from PIL import Image
root = pathlib.Path(__file__).resolve().parent.parent
CROP = {"bunya": (380, 130, 700, 450), "lizik": (240, 330, 560, 650)}
for name, box in CROP.items():
    im = Image.open(root / f"art/{name}.jpg").convert("RGB").crop(box).resize((240, 240))
    b = io.BytesIO(); im.save(b, "JPEG", quality=78)
    (root / f"src/assets/{name}_face.b64").write_text(base64.b64encode(b.getvalue()).decode())
    print("OK", name)
