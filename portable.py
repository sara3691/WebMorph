"""Bundle the editor and its image assets in one HTML file."""
import base64
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parent
dist = root / 'dist'
text = (dist/'index.html').read_text(encoding='utf8')
text = text.replace('<link rel="stylesheet" href="editor.css">', '<style>'+ (dist/'editor.css').read_text(encoding='utf8') + '</style>')
assets = {f.name: 'data:image/jpeg;base64,'+base64.b64encode(f.read_bytes()).decode('ascii') for f in dist.glob('scene*.jpg')}

def bundle(m):
    js = (dist/m.group(1)).read_text(encoding='utf8')
    js = js.replace('</script', r'<\/script')
    return '<script>\n' + js + '\n</script>'

text = re.sub(r'<script src="([\w.]+)"></script>',bundle,text)
# Resolve demo asset URLs in generated HTML, the editor and the export.
text = text.replace('<head>', '<head><script>const images='+json.dumps(assets)+';</script>',1)
text = text.replace("n.src||'scene1.jpg'", "(images[n.src||'scene1.jpg']||n.src)")
(root/'WebMorph.html').write_text(text,encoding='utf8')
