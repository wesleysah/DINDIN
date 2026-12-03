# Servidor local SÓ para ver o protótipo.
# Lê dados-exemplo.json e nunca grava nada em disco: o que for salvo na tela
# fica só na memória e some ao fechar o servidor. Não fala com o app de verdade.
import http.server, json, os, copy

ROOT = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(ROOT, 'dados-exemplo.json'), encoding='utf-8') as f:
    SEED = json.load(f)
state = {'data': copy.deepcopy(SEED), 'revision': 0}


class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def _json(self, obj):
        b = json.dumps(obj).encode()
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(b)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(b)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def do_GET(self):
        if self.path.startswith('/api/state'):
            return self._json(state)
        return super().do_GET()

    def do_PUT(self):
        n = int(self.headers.get('Content-Length', 0))
        body = json.loads(self.rfile.read(n))
        state['data'] = body['data']
        state['revision'] += 1
        return self._json(state)


print('Protótipo em http://127.0.0.1:5188/  (original em /original.html)')
http.server.ThreadingHTTPServer(('127.0.0.1', 5188), H).serve_forever()
