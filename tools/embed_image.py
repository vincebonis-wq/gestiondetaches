#!/usr/bin/env python3
"""Préparer une image (affiche, couverture, maquette) pour la mettre en texture dans index.html.
Usage : python3 -I tools/embed_image.py <image> <sortie.b64> [largeur=768] [x0 y0 x1 y1 (recadrage)]
Écrit le base64 JPEG (qualité 78) à coller dans une constante `const MON_IMAGE = 'data:image/jpeg;base64,…'`,
puis l'utiliser avec PART.screen(…, MON_IMAGE) ou new T3.TextureLoader().load(MON_IMAGE)."""
import sys, base64, io
from PIL import Image
if len(sys.argv) < 3: sys.exit(__doc__)
src, dst = sys.argv[1], sys.argv[2]; w = int(sys.argv[3]) if len(sys.argv) > 3 else 768
im = Image.open(src).convert('RGB')
if len(sys.argv) > 7: im = im.crop(tuple(int(v) for v in sys.argv[4:8]))
im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
buf = io.BytesIO(); im.save(buf, 'JPEG', quality=78); open(dst, 'w').write(base64.b64encode(buf.getvalue()).decode())
print(dst, im.size, round(len(buf.getvalue()) / 1024), 'Ko')
