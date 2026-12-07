# Local preview that behaves like GitHub Pages (clean URLs such as /terms, custom 404, video byte ranges).
# Usage: python preview.py   then open http://127.0.0.1:8765
# Phone on the same Wi-Fi: set HOST=0.0.0.0 first, then open http://<this PC's IP>:8765
import http.server, os, re, sys, urllib.parse
root = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=root, **k)
    def send_head(s):
        path = urllib.parse.unquote(s.path.split('?')[0].split('#')[0])
        fs = os.path.join(root, path.lstrip('/'))
        if not os.path.splitext(path)[1] and not os.path.isdir(fs) and os.path.isfile(fs + '.html'):
            s.path = path + '.html'
        elif not os.path.exists(fs):
            s.send_response(404); s.send_header('Content-Type', 'text/html; charset=utf-8'); s.end_headers()
            return open(os.path.join(root, '404.html'), 'rb')
        m = re.match(r'bytes=(\d*)-(\d*)$', s.headers.get('Range', ''))
        if m and os.path.isfile(fs):  # Safari on iPhone won't play video without byte ranges
            size = os.path.getsize(fs)
            start = int(m[1]) if m[1] else max(0, size - int(m[2] or 0))
            end = min(int(m[2]), size - 1) if (m[1] and m[2]) else size - 1
            if start >= size:
                s.send_response(416); s.send_header('Content-Range', f'bytes */{size}'); s.end_headers(); return None
            f = open(fs, 'rb'); f.seek(start)
            s.send_response(206)
            s.send_header('Content-Type', s.guess_type(fs))
            s.send_header('Content-Range', f'bytes {start}-{end}/{size}')
            s.send_header('Content-Length', str(end - start + 1))
            s.send_header('Accept-Ranges', 'bytes')
            s.end_headers()
            s._left = end - start + 1
            return f
        return super().send_head()
    def copyfile(s, src, dst):
        left = getattr(s, '_left', None)
        if left is None: return super().copyfile(src, dst)
        while left > 0:
            b = src.read(min(65536, left))
            if not b: break
            dst.write(b); left -= len(b)
        s._left = None
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.md': 'text/markdown; charset=utf-8', '.mp4': 'video/mp4', '.webp': 'image/webp'}
host = os.environ.get('HOST', '127.0.0.1')
print(f'Serving on http://{host}:8765', flush=True)
http.server.ThreadingHTTPServer((host, 8765), H).serve_forever()
