"""Compara a demo com uma foto de referência dela mesma. Relógio e sorteio são fixos: sem mudança, a diferença é zero.

    python3 testes/igual.py base              grava a referência (rode antes de começar a mexer)
    python3 testes/igual.py                   compara fonte/ com a referência
    python3 testes/igual.py --cenas praia,pier   só as cenas citadas
    python3 testes/igual.py --pasta ../agua/fonte   outra cópia do projeto

Sai com erro se algo mudou. O antes e depois fica em testes/.igual/diferencas.jpg da cópia testada.
Precisa de: pip install playwright opencv-python ; playwright install chromium (ou a variável CHROME com o caminho do navegador).
"""
import argparse, base64, json, os, re, sys
import cv2, numpy as np
from playwright.sync_api import sync_playwright

AQUI = os.path.dirname(os.path.abspath(__file__))
# nome: câmera, luz, chuva, comparação A/B
CENAS = {
    'enseada': ('enseada', 'dia', 0, None), 'praia': ('praia', 'dia', 0, None), 'aerea': ('aerea', 'dia', 0, None),
    'hotel': ('hotel', 'tarde', 0, None), 'hotel-noite': ('hotel', 'noite', 0, None), 'estrada-chuva': ('estrada', 'noite', 1, None),
    'chuvaperto': ('chuvaperto', 'dia', 1, None), 'carro': ('carro', 'tarde', 0, None), 'volante': ('volante', 'dia', 0, None),
    'volante-chuva': ('volante', 'dia', 1, None), 'saida-noite': ('saida', 'noite', 0, None), 'grid': ('grid', 'dia', 0, None),
    'bosque': ('bosque', 'tarde', 0, None), 'pier-ab': ('pier', 'dia', 0, 'esp'), 'carro-ab': ('carro', 'dia', 0, 'tudo'),
    'raios-ab': ('enseada', 'tarde', 0, 'brr'),
}
TIPO = {'js': 'text/javascript', 'html': 'text/html', 'json': 'application/json', 'png': 'image/png', 'jpg': 'image/jpeg', 'webp': 'image/webp'}
INICIO = """window.__teste=true; window.__sh=new Set();
const f=WebGL2RenderingContext.prototype.shaderSource; WebGL2RenderingContext.prototype.shaderSource=function(a,b){ __sh.add(b); return f.call(this,a,b); };
let s=1; Math.random=()=>(s=s*16807%2147483647)/2147483647; let t=0; performance.now=()=>t+=1;"""
QUADRO = """([c,l,ch,ab])=>{ const D=demo,E=D.E; E.ab=null; D.chove(ch); D.U.uChuva.value=D.U.uMolh.value=E.molhado=ch; D.aplicaLuz(l); D.vaiPara(c,0);
 D.U.uT.value=40; D.mundo.salta(40,c==='grid'?290:c==='saida'?200:700); D.reset(); if(ab){ E.ab={id:ab}; E.corte=.5; }
 for(let i=0;i<7;i++) D.passo(.033); return D.R.domElement.toDataURL('image/png'); }"""


def limpa(t):
    t = re.sub(r'//[^\n]*', '', re.sub(r'/\*.*?\*/', ' ', t, flags=re.S))
    t = ''.join('\n' + re.sub(r'\s+', ' ', x.strip()) + '\n' if x.strip().startswith('#') else ' ' + x.strip() for x in t.split('\n'))
    t = re.sub(r' ?([^\w\s#.]) ?', r'\1', re.sub(r'[ \t]+', ' ', t))
    return re.sub(r'\s*\n\s*', '\n', t).strip()


def filma(pasta, saida, nomes):
    os.makedirs(saida, exist_ok=True); avisos = []

    def rota(r):
        u = r.request.url
        if not u.startswith('http://d/'): return r.abort()
        p = os.path.join(pasta, u[9:].split('?')[0] or 'index.html')
        if os.path.exists(p): r.fulfill(body=open(p, 'rb').read(), content_type=TIPO.get(p.split('.')[-1], 'application/octet-stream'))
        else: r.fulfill(status=404, body='')
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        g = b.new_page(viewport={'width': 480, 'height': 270})
        g.on('console', lambda m: avisos.append(m.text[:600]) if m.type == 'error' and 'ERR_FAILED' not in m.text else None); g.on('pageerror', lambda e: avisos.append(str(e)[:600]))
        g.route('**/*', rota); g.add_init_script(INICIO); g.goto('http://d/'); g.wait_for_function('window.__pronto||window.__erro', timeout=120000)
        erro = g.evaluate('window.__erro||""')
        if erro: print('A demo não abriu:\n' + erro[:1500]); print('\n'.join(avisos)); sys.exit(2)
        g.evaluate("document.querySelector('#capa')?.remove(); document.body.classList.add('limpo'); demo.E.escala=1; demo.E.auto=false")
        for n in nomes: open(f'{saida}/{n}.png', 'wb').write(base64.b64decode(g.evaluate(QUADRO, list(CENAS[n])).split(',')[1]))
        json.dump(sorted({limpa(t) for t in g.evaluate('[...__sh]')}), open(saida + '/shaders.json', 'w')); b.close()
    for a in dict.fromkeys(avisos): print('ERRO no console:', a)
    return avisos


def referencia():
    """A cópia de um agente fica dentro do projeto e usa a referência do projeto."""
    d = os.path.dirname(AQUI)
    while o.acao == 'compara' and d != os.path.dirname(d):
        if os.path.exists(d + '/testes/.igual/base'): return d + '/testes/.igual/base'
        d = os.path.dirname(d)
    return AQUI + '/.igual/base'


ap = argparse.ArgumentParser(); ap.add_argument('acao', nargs='?', default='compara', choices=['base', 'compara']); ap.add_argument('--pasta', default=AQUI + '/../fonte'); ap.add_argument('--cenas'); o = ap.parse_args()
nomes = o.cenas.split(',') if o.cenas else list(CENAS); base, sai = referencia(), os.path.abspath(o.pasta) + '/../testes/.igual'; novo = sai + '/novo'
if o.acao == 'base': filma(o.pasta, base, list(CENAS)); print('referência gravada:', len(CENAS), 'cenas'); sys.exit()
if not os.path.exists(base): sys.exit('Falta a referência. Rode: python3 testes/igual.py base')
av = filma(o.pasta, novo, nomes); fotos = []
for n in nomes:
    a, b = (cv2.imread(f'{q}/{n}.png') for q in (base, novo)); d = cv2.absdiff(a, b)
    print(f'{n:15}', 'igual' if not d.any() else f'mudou {100 * (d.max(2) > 3).mean():.1f}% dos pixels, média {d.mean():.3f}')
    if d.any(): fotos.append(np.hstack([a, b, cv2.convertScaleAbs(d, alpha=4)]))
if fotos: cv2.imwrite(sai + '/diferencas.jpg', np.vstack(fotos)); print('antes | depois | diferença x4 em', os.path.relpath(sai + '/diferencas.jpg'))
if not o.cenas:
    A, B = (set(json.load(open(q + '/shaders.json'))) for q in (base, novo)); print('shaders que mudaram:', len(B - A), 'de', len(B))
    if A != B: fotos.append(1)
print('TUDO IGUAL' if not fotos and not av else 'HÁ DIFERENÇAS'); sys.exit(1 if fotos or av else 0)
