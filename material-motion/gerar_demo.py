# Monta material-motion/DinDin-demo.html: a tela real do DinDin com dados INVENTADOS,
# funcionando sozinha (sem servidor, sem login). Nada aqui vem dos dados de verdade.
import io, json, random, sys

RAIZ = sys.argv[1]  # pasta do projeto. Uso: python material-motion/gerar_demo.py .
random.seed(42)
CRIADO = 1790000000000

lanc, fixas = {}, {}
n = 0
def uid(p):
    global n; n += 1; return f'{p}{n:04d}'

def L(data, desc, valor, tipo, cat, pago=True, baixado=None, obs=''):
    d = dict(categoria=cat, criadoEm=CRIADO, data=data, descricao=desc, obs=obs, status=pago, tipo=tipo, valor=int(round(valor * 100)))
    if baixado is not None: d['valorBaixado'] = int(round(baixado * 100))
    lanc[uid('d')] = d

def F(desc, valor, tipo, cat, dia, inicio='2026-01', fim=None, pagos_ate='2026-11', extra_ex=None):
    ex = {}
    y, m = map(int, inicio.split('-'))
    while f'{y}-{m:02d}' <= pagos_ate:
        ex[f'{y}-{m:02d}'] = {'status': True}
        m += 1
        if m > 12: y, m = y + 1, 1
    ex.update(extra_ex or {})
    fixas[uid('fx')] = dict(categoria=cat, criadoEm=CRIADO, descricao=desc, dia=dia, excecoes=ex, fim=fim, inicio=inicio, obs='', tipo=tipo, valor=int(valor * 100))

# Receitas fixas (clientes mensais)
F('Padaria Grão Dourado', 1800, 'receita', 'clientes', 5)
F('Clínica Sorriso Leve', 2400, 'receita', 'clientes', 10, extra_ex={'2026-12': {'status': False}})
F('Academia Ritmo', 1500, 'receita', 'clientes', 15, inicio='2026-03')
F('Imobiliária Porto Novo', 3200, 'receita', 'clientes', 20, pagos_ate='2026-10')  # novembro atrasado
F('Café Tropeiro', 950, 'receita', 'clientes', 25, inicio='2026-05')

# Despesas fixas
F('Aluguel', 1850, 'despesa', 'moradia', 5)
F('Internet fibra', 119.90, 'despesa', 'servicos', 10)
F('Plano de saúde', 480, 'despesa', 'saude', 12)
F('Academia', 109.90, 'despesa', 'saude', 8)
F('Pacote de design (assinatura)', 289, 'despesa', 'assinaturas', 14)
F('Streaming de música', 21.90, 'despesa', 'assinaturas', 18)
F('DAS MEI', 76.60, 'despesa', 'impostos', 20)
F('Contador', 350, 'despesa', 'servicos', 22)

# Parcelado: notebook em 10x a partir de junho
g = 'gNOTE01'
for k in range(1, 11):
    y, m = 2026 + (5 + k - 1) // 12, (5 + k - 1) % 12 + 1
    data = f'{y}-{m:02d}-07'
    lanc[uid('p')] = dict(categoria='cartao', criadoEm=CRIADO, data=data, descricao='Notebook novo', obs='', status=data < '2026-12-01',
                          tipo='despesa', valor=64990, valorBaixado=0, grupo=g, parcela=k, total=10)

# Freelas e extras ao longo do ano
FREELAS = ['Logo Sabor da Terra', 'Site Studio Lumi', 'Identidade Vila Verde', 'Cardápio Bistrô 21', 'Posts Ótica Visão',
           'Landing page Fit Lab', 'Rótulo Mel do Sertão', 'Vídeo Pet Amigo', 'Apresentação Constrular', 'Catálogo Moda Rio',
           'Banner Feira Livre', 'Logo Barbearia Norte', 'Site Advocacia Lima', 'Embalagem Doce Mel', 'Motion Auto Peças Sul']
for mes in range(1, 13):
    for _ in range(random.choice([1, 2, 2, 3])):
        dia = random.randint(2, 27)
        data = f'2026-{mes:02d}-{dia:02d}'
        if data > '2026-12-05': continue
        L(data, random.choice(FREELAS), random.choice([450, 600, 800, 1200, 1500, 2200]), 'receita', random.choice(['freela', 'freela', 'extra']))
    if mes in (3, 7, 11):
        L(f'2026-{mes:02d}-28', 'Venda de templates', random.choice([180, 240, 320]), 'receita', 'produtos')
    L(f'2026-{mes:02d}-28', 'Rendimento poupança', round(random.uniform(38, 70), 2), 'receita', 'rendimentos')

# Despesas variáveis
for mes in range(1, 12):
    for desc, cat, a, b, dia in [('Supermercado', 'alimentacao', 520, 780, 9), ('Energia', 'moradia', 160, 260, 15), ('Água', 'moradia', 60, 95, 16),
                                 ('Combustível', 'transporte', 220, 360, 11), ('Farmácia', 'saude', 40, 140, 19), ('Restaurante', 'lazer', 90, 260, 24),
                                 ('Cartão de crédito', 'cartao', 600, 1100, 26)]:
        L(f'2026-{mes:02d}-{dia:02d}', desc, round(random.uniform(a, b), 2), 'despesa', cat)
    if mes in (2, 8):
        L(f'2026-{mes:02d}-12', 'Curso de motion', 397, 'despesa', 'educacao')
    if mes == 4:
        L('2026-04-18', 'IPVA', 1240.55, 'despesa', 'impostos')

# Dezembro: o mês atual, com coisas pagas, pendentes e um recebimento parcial
L('2026-12-02', 'Supermercado', 412.37, 'despesa', 'alimentacao')
L('2026-12-03', 'Combustível', 180, 'despesa', 'transporte')
L('2026-12-04', 'Site Studio Lumi', 2200, 'receita', 'freela', pago=False, baixado=1100, obs='Metade na entrega, metade na publicação')
L('2026-12-15', 'Energia', 214.80, 'despesa', 'moradia', pago=False)
L('2026-12-26', 'Cartão de crédito', 890.40, 'despesa', 'cartao', pago=False)
L('2026-12-18', 'Presentes de Natal', 650, 'despesa', 'lazer', pago=False)
L('2026-12-20', 'Identidade Vila Verde', 1800, 'receita', 'freela', pago=False)
# Um atrasado do mês passado
L('2026-11-21', 'Cardápio Bistrô 21', 800, 'receita', 'freela', pago=False)

clientes = {
    'cl1': dict(nome='Padaria Grão Dourado', razao='GRÃO DOURADO PANIFICAÇÃO LTDA', cnpjs=[{'numero': '12.345.678/0001-90', 'rotulo': 'Matriz'}, {'numero': '12.345.678/0002-71', 'rotulo': 'Loja Centro'}], obs='Contato: Marta (financeiro)', criadoEm=CRIADO),
    'cl2': dict(nome='Clínica Sorriso Leve', razao='SORRISO LEVE ODONTOLOGIA LTDA', cnpjs=[{'numero': '23.456.789/0001-01', 'rotulo': ''}], obs='', criadoEm=CRIADO),
    'cl3': dict(nome='Academia Ritmo', razao='RITMO FITNESS EIRELI', cnpjs=[{'numero': '34.567.890/0001-12', 'rotulo': ''}], obs='Paga por Pix', criadoEm=CRIADO),
    'cl4': dict(nome='Imobiliária Porto Novo', razao='PORTO NOVO EMPREENDIMENTOS IMOBILIÁRIOS LTDA', cnpjs=[{'numero': '45.678.901/0001-23', 'rotulo': ''}], obs='Boleto todo dia 20', criadoEm=CRIADO),
    'cl5': dict(nome='Café Tropeiro', razao='CAFÉ TROPEIRO COMÉRCIO DE ALIMENTOS ME', cnpjs=[{'numero': '56.789.012/0001-34', 'rotulo': ''}], obs='', criadoEm=CRIADO),
    'cl6': dict(nome='Studio Lumi', razao='LUMI FOTOGRAFIA LTDA', cnpjs=[{'numero': '67.890.123/0001-45', 'rotulo': ''}], obs='Projeto do site em andamento', criadoEm=CRIADO),
}

dados = {'lanc': lanc, 'fixas': fixas, 'cats': None, 'clientes': clientes}

# Simulação do servidor, dentro da própria página: nada sai do navegador.
MOCK = """<script>
/* DEMONSTRAÇÃO: dados inventados, guardados só na memória desta página. */
(function(){
  var estado={revision:1,data:%s};
  var _fetch=window.fetch.bind(window);
  function resp(obj,status){return Promise.resolve(new Response(JSON.stringify(obj),{status:status||200,headers:{'Content-Type':'application/json'}}));}
  window.fetch=function(url,opts){
    var u=String(url&&url.url||url), m=(opts&&opts.method||'GET').toUpperCase();
    if(u.indexOf('/api/state')>-1){
      if(m==='PUT'){ try{var b=JSON.parse(opts.body); estado.data=b.data; estado.revision++;}catch(e){} }
      return resp(estado);
    }
    if(u.indexOf('/api/voz/falha')>-1) return resp({ok:true});
    if(u.indexOf('/api/voz')>-1) return resp({texto:'recebi 950 do Café Tropeiro hoje'});
    if(u.indexOf('/api/convites')>-1) return resp({link:'https://dindinpessoal.com.br/convite/Xk3pQ9vT2mWd8LrA5nYb7cFh',dias:7});
    if(u.indexOf('/api/')>-1) return resp({ok:true});
    return _fetch(url,opts);
  };
  window.DINDIN_VOZ_SERVIDOR=true;
})();
</script>
"""

tela = io.open(RAIZ + '/servidor/tela.html', encoding='utf-8').read()
conta_js = io.open(RAIZ + '/servidor/conta.js', encoding='utf-8').read()
mock = MOCK % json.dumps(dados, ensure_ascii=False).replace('</', '<\\/')
tela = tela.replace('<head>', '<head>\n' + mock, 1)
assert tela.count('</body>') >= 1
i = tela.rfind('</body>')
conta = '<script>window.DINDIN_CONTA={"usuario":"voce@exemplo.com","dono":true};</script>\n<script>' + conta_js + '</script>\n'
tela = tela[:i] + conta + tela[i:]
io.open(RAIZ + '/material-motion/DinDin-demo.html', 'w', encoding='utf-8', newline='').write(tela)
io.open(RAIZ + '/material-motion/dados-ficticios.json', 'w', encoding='utf-8').write(json.dumps(dados, ensure_ascii=False, indent=1))
print('ok', len(lanc), 'lançamentos,', len(fixas), 'fixos,', len(tela), 'bytes')
