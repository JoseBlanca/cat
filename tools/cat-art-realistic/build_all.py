"""Build every realistic artwork and the preview page.

    uv run -q --with skia-pathops --with fonttools --with numpy --with scipy --with pillow --with skia-python \
        python build_all.py [front] [side]
"""
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'assets', 'cat-realistic')
TARGETS = {
    'side': [('side', 'A', 'cat-a.svg'), ('side', 'B', 'cat-b.svg')],
    'front': [('front', 'A', 'cat-a-front.svg'), ('front', 'B', 'cat-b-front.svg')],
}
which = sys.argv[1:] or ['side', 'front']
for w in which:
    for pose, style, name in TARGETS[w]:
        subprocess.run([sys.executable, os.path.join(HERE, 'gen.py'), pose, style, os.path.join(OUT, name)], check=True)
subprocess.run([sys.executable, os.path.join(HERE, 'build_preview.py')], check=True)
