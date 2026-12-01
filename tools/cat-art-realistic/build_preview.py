"""Embed cat.svg into assets/cat-alternatives/realistic/preview.html (works from file://)."""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'assets', 'cat-alternatives', 'realistic')

html = open(os.path.join(HERE, 'preview.tmpl.html')).read()
svg = open(os.path.join(OUT, 'cat.svg')).read().strip()
html = html.replace('<!--EMBED-->', f'<script type="text/plain" id="svg-realistic">\n{svg}\n</script>')
open(os.path.join(OUT, 'preview.html'), 'w').write(html)
print('preview', len(html))
