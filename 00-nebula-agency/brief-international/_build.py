"""Construit _dist/ a partir de _src.html : logo et favicon en base64, en-tetes."""
import base64, io, os, shutil
from PIL import Image
ICI = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(ICI, '_src.html'), encoding='utf-8').read()
logo = base64.b64encode(open(os.path.join(ICI, '_logo.webp'), 'rb').read()).decode()
im = Image.open(os.path.join(ICI, '..', 'logo-nebula-agency.jpg')).crop((480, 250, 1080, 540)).resize((96, 46))
fond = Image.new('RGB', (96, 96), (8, 7, 26)); fond.paste(im, (0, 25))  # favicon : fond nuit opaque
b = io.BytesIO(); fond.save(b, 'PNG', optimize=True)
fav = base64.b64encode(b.getvalue()).decode()
out = src.replace('{{LOGO}}', logo).replace('{{FAV}}', fav)
assert '{{' not in out
dist = os.path.join(ICI, '_dist'); os.makedirs(dist, exist_ok=True)
open(os.path.join(dist, 'index.html'), 'w', encoding='utf-8', newline='\n').write(out)
shutil.copy(os.path.join(ICI, '_headers'), os.path.join(dist, '_headers'))
print('index.html', len(out.encode()) // 1024, 'Ko')
