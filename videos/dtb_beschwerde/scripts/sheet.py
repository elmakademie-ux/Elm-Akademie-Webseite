"""Kontaktbogen: python3 scripts/sheet.py ausgabe.png id1 id2 ...  (max. 9 Folien, 3x3)"""
import sys
from PIL import Image
out, ids = sys.argv[1], sys.argv[2:]
sheet = Image.new('RGB', (1920, 1080), 'white')
for j, i in enumerate(ids[:9]):
    sheet.paste(Image.open(f'out/stills/{i}.png').resize((640, 360)), ((j % 3) * 640, (j // 3) * 360))
sheet.save(out)
