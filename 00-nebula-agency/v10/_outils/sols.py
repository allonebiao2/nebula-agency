# -*- coding: utf-8 -*-
"""Les ombres au sol passent en WebP."""
import glob, os
from PIL import Image
d = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "site", "assets", "3d")
for f in glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), "_brut", "*-sol.png")):
    o = os.path.join(d, os.path.basename(f).replace(".png", ".webp")); Image.open(f).save(o, quality=82, method=6)
