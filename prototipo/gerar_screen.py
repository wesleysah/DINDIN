# Gera app/screen.ts (a tela de verdade do DinDin) com o redesign.
# Parte sempre da tela original (original.html + logo embutido), então pode rodar quantas vezes quiser.
# Só muda visual: somas, gravação e dados ficam iguais.
import base64, json, os, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(ROOT)

html = open(os.path.join(ROOT, 'original.html'), encoding='utf-8').read()
logo = base64.b64encode(open(os.path.join(ROOT, 'imagens', 'imagem-01.jpg'), 'rb').read()).decode()
html = html.replace('imagens/imagem-01.jpg', 'data:image/jpeg;base64,' + logo)

with tempfile.TemporaryDirectory() as tmp:
    entrada, saida = os.path.join(tmp, 'entrada.html'), os.path.join(tmp, 'saida.html')
    open(entrada, 'w', encoding='utf-8', newline='\n').write(html)
    subprocess.run([sys.executable, os.path.join(ROOT, 'aplicar_redesign.py'), entrada, saida], check=True)
    novo = open(saida, encoding='utf-8').read()

open(os.path.join(APP, 'app', 'screen.ts'), 'w', encoding='utf-8', newline='\n').write(
    'export const screen = ' + json.dumps(novo, ensure_ascii=False) + ';\n')
print('app/screen.ts gerado')

# Versão para a Hostinger (servidor/tela.html): igual, mais uma linha que leva para o login quando a sessão expira.
SESSAO = ('<script>(()=>{const f=window.fetch;window.fetch=async(...a)=>{const r=await f(...a);'
          "if(r.status===401&&String(a[0]).startsWith('/api/'))location.href='/entrar';return r;};})();</script>\n")
assert novo.count('</head>') == 1
open(os.path.join(APP, 'servidor', 'tela.html'), 'w', encoding='utf-8', newline='\n').write(
    novo.replace('</head>', SESSAO + '</head>'))
print('servidor/tela.html gerado')
