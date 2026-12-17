"""WebMorph local editor with optional offline Tesseract OCR. Python 3.10+."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from functools import partial
import csv
import io
import json
import os
import shutil
import subprocess
import threading
import webbrowser

ROOT = Path(__file__).resolve().parent / 'dist'
TESS = shutil.which("tesseract")
if not TESS and os.name == 'nt':
    candidate = Path(os.getenv("ProgramFiles", "C:/Program Files")) / "Tesseract-OCR/tesseract.exe"
    if candidate.is_file():
        TESS = str(candidate)

def lines(tsv):
    groups = {}
    for row in csv.DictReader(io.StringIO(tsv), delimiter='\t', quoting=csv.QUOTE_NONE):
        if not row.get('text', '').strip() or float(row['conf']) < 35:
            continue
        key = tuple(row[n] for n in ("block_num", "par_num", "line_num"))
        x,y,w,h = (int(row[n]) for n in ("left", "top", "width", "height"))
        line = groups.setdefault(key, dict(x=x,y=y,right=x+w,bottom=y+h,words=[]))
        line['words'].append(row['text'])
        line.update(x=min(x,line['x']),y=min(y,line['y']),right=max(x+w,line['right']),bottom=max(y+h,line['bottom']))
    return [dict(x=l['x'],y=l['y'],w=l['right']-l['x'],h=l['bottom']-l['y'],text=' '.join(l['words'])) for l in groups.values()][:100]

class Editor(SimpleHTTPRequestHandler):
    def do_POST(self):
        expected = '127.0.0.1:' + str(self.server.server_port)
        if self.headers.get('Host') != expected or self.headers.get('Origin') != 'http://' + expected:
            return self.send_error(403)
        if self.path != '/ocr' or self.headers.get('Content-Type') != 'image/png':
            return self.send_error(404)
        if not TESS:
            return self.send_error(503)
        try:
            size = int(self.headers.get('Content-Length','0'))
            if not 0 < size <= 24000000:
                return self.send_error(413)
            image = self.rfile.read(size)
            if not image.startswith(b'\x89PNG\r\n\x1a\n') or int.from_bytes(image[16:20],'big') * int.from_bytes(image[20:24],'big') > 6000000:
                return self.send_error(400)
            result = subprocess.run([TESS,'stdin','stdout','-l','eng','--psm','11','tsv'],
                                    input=image, capture_output=True, check=True, timeout=30)
            payload=json.dumps(lines(result.stdout.decode('utf8'))).encode()
        except (ValueError, OSError, subprocess.SubprocessError):
            return self.send_error(422)
        self.send_response(200)
        self.send_header("Content-Type","application/json")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 8787), partial(Editor, directory=str(ROOT))) as server:
        address = 'http://127.0.0.1:8787/'
        print('WebMorph', address, ' | Ctrl+C to stop')
        print('English OCR available' if TESS else 'Standard detection enabled. Install Tesseract with English for optional OCR.')
        threading.Timer(.4, webbrowser.open, args=(address,)).start()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
