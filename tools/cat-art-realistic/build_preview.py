"""Embed the artworks into assets/cat-realistic/preview.html (works from file://)."""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..')
FILES = {
    'kawaii': 'assets/cat/cat.svg',
    'a-side': 'assets/cat-realistic/cat-a.svg',
    'b-side': 'assets/cat-realistic/cat-b.svg',
    'a-front': 'assets/cat-realistic/cat-a-front.svg',
    'b-front': 'assets/cat-realistic/cat-b-front.svg',
}
SIDE_TORTIE = '[150, 100, 20, 3], [96, 150, 12, 7], [250, 190, 26, 11], [330, 260, 24, 5], [400, 210, 22, 9], [178, 250, 20, 21], [165, 360, 14, 4], [395, 350, 14, 12], [455, 120, 14, 8], [290, 200, 14, 2]'
SIDE_CALICO = '[90, 100, 40, 2], [280, 170, 50, 6], [380, 320, 40, 1], [215, 260, 30, 8]'

html = open(os.path.join(HERE, 'preview.tmpl.html')).read()
emb = []
for key, rel in FILES.items():
    p = os.path.join(ROOT, rel)
    if os.path.exists(p):
        emb.append(f'<script type="text/plain" id="svg-{key}">\n{open(p).read().strip()}\n</script>')
html = html.replace('<!--EMBED-->', '\n'.join(emb))
html = html.replace('[[__SIDE_TORTIE__]]', f'[{SIDE_TORTIE}]').replace('[[__SIDE_CALICO__]]', f'[{SIDE_CALICO}]')
open(os.path.join(ROOT, 'assets/cat-realistic/preview.html'), 'w').write(html)
print('preview', len(html))
