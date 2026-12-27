# Servidor local sem Node. Uso: python servir.py [pasta] [porta]
import sys, functools, http.server as h
pasta = sys.argv[1] if len(sys.argv) > 1 else 'pronto'; porta = int(sys.argv[2]) if len(sys.argv) > 2 else 8080
class S(h.SimpleHTTPRequestHandler):
    extensions_map = {**h.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.webp': 'image/webp', '.json': 'application/json'}
print(f'Abra http://localhost:{porta}'); h.ThreadingHTTPServer(('127.0.0.1', porta), functools.partial(S, directory=pasta)).serve_forever()
