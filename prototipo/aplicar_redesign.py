# Gera index.html (protótipo) a partir de original.html.
# Só muda visual: HTML, CSS e a forma de exibir. Somas, gravação e dados ficam iguais.
import os, sys

import re

ROOT = os.path.dirname(os.path.abspath(__file__))
# Uso: python aplicar_redesign.py                -> original.html vira index.html (protótipo)
#      python aplicar_redesign.py ENTRADA SAIDA  -> qualquer HTML da tela original
ENTRADA = sys.argv[1] if len(sys.argv) > 2 else os.path.join(ROOT, 'original.html')
SAIDA = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, 'index.html')
s = open(ENTRADA, encoding='utf-8').read()
# o logo pode ser um arquivo (protótipo) ou vir embutido em base64 (app de verdade)
LOGO = re.search(r'<div class="brand"><img src="([^"]+)"', s).group(1)

ICONS = {
    'eye': '<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>',
    'eyeoff': '<path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><path d="m2 2 20 20"/>',
    'upload': '<path d="M12 3v12"/><path d="m17 8-5-5-5 5"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>',
    'download': '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
    'up': '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
    'down': '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
    'clock': '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    'tag': '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r="1" fill="currentColor"/>',
    'receipt': '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>',
    'chart': '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    'users': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    'plus': '<path d="M5 12h14"/><path d="M12 5v14"/>',
    'mic': '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
    'left': '<path d="m15 18-6-6 6-6"/>',
    'right': '<path d="m9 18 6-6-6-6"/>',
}
def I(name, extra=''):
    return ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" '
            'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"%s>%s</svg>' % (extra, ICONS[name]))


def swap(src, start, end, new, label):
    i = src.find(start)
    j = src.find(end, i + 1)
    if i < 0 or j < 0 or src.count(start) != 1:
        sys.exit('Não achei o trecho: ' + label)
    return src[:i] + new + src[j:]


def rep(src, old, new, label):
    if src.count(old) != 1:
        sys.exit('Trecho não é único ou não existe: ' + label)
    return src.replace(old, new)


# ---------- HTML: topo ----------
s = swap(s, '<div class="top">', '<div class="banner"', f'''<div class="top">
    <div class="brand"><img src="{LOGO}" alt="DinDin" width="40" height="40"><div class="hello"><small>DinDin</small><b>Minhas finanças</b></div></div>
    <div class="top-acts">
      <button class="ibtn" data-act="eye" id="eye" aria-label="Ocultar valores" aria-pressed="false">{I('eye')}</button>
      <button class="ibtn" id="backup-cloud" aria-label="Baixar backup" title="Baixar backup">{I('download')}</button>
      <button class="ibtn" id="restore-btn" aria-label="Restaurar backup" title="Restaurar backup">{I('upload')}</button>
      <input type="file" id="restore-file" accept="application/json,.json" hidden>
    </div>
  </div>
  ''', 'topo')

# ---------- HTML: cartão de saldo + entradas/saídas + atalhos ----------
s = swap(s, '<section class="period"', '<div class="tabs"', f'''<div class="overview">
  <section class="hero" aria-label="Resumo do período">
    <section class="period" aria-label="Período">
      <div class="nav">
        <button class="arrow" data-act="prev" aria-label="Período anterior">{I('left')}</button>
        <div class="plabel"><h1 id="plabel">Outubro 2026</h1><small id="psub"></small></div>
        <button class="arrow" data-act="next" aria-label="Próximo período">{I('right')}</button>
      </div>
      <div class="seg" id="gran" role="group" aria-label="Agrupar por">
        <button data-gran="mes" aria-pressed="true">Mês</button>
        <button data-gran="tri" aria-pressed="false">Trimestre</button>
        <button data-gran="sem" aria-pressed="false">Semestre</button>
        <button data-gran="ano" aria-pressed="false">Ano</button>
      </div>
    </section>
    <section class="sum" id="sum"></section>
  </section>
  <section class="flow" id="flow" aria-label="Receitas e despesas"></section>
  <nav class="quick" aria-label="Ações rápidas">
    <button class="q-in" data-act="new-rec"><span>{I('up')}</span>Receita</button>
    <button class="q-out" data-act="new-des"><span>{I('down')}</span>Despesa</button>
    <button data-act="show-late"><span>{I('clock')}</span>Pendentes</button>
    <button data-act="open-cats"><span>{I('tag')}</span>Categorias</button>
  </nav>
  </div>

  ''', 'período e resumo')

# ---------- HTML: abas viram barra de navegação ----------
s = swap(s, '<div class="tabs"', '<section id="v-lanc"', f'''<div class="tabs" role="tablist">
    <button role="tab" id="tab-lanc" aria-selected="true" data-tab="lanc">{I('receipt')}<span>Lançamentos</span></button>
    <button role="tab" id="tab-painel" aria-selected="false" data-tab="painel">{I('chart')}<span>Painel</span></button>
    <button class="bar-voice" data-act="voice" aria-label="Lançar por voz">{I('mic')}</button>
    <button role="tab" id="tab-cli" aria-selected="false" data-tab="cli">{I('users')}<span>Clientes</span></button>
    <button class="bar-new" data-act="new" aria-label="Novo lançamento">{I('plus')}<span>Novo</span></button>
  </div>

  ''', 'abas')

s = rep(s, '<button class="fab" data-act="new" aria-label="Novo lançamento">+</button>',
        f'<button class="fab-voice" data-act="voice" aria-label="Lançar por voz">{I("mic")}</button>\n'
        f'<button class="fab" data-act="new" aria-label="Novo lançamento">{I("plus")}</button>', 'botão +')

# ---------- HTML: pop-ups ----------
X = f'<button class="xbtn" data-act="close" aria-label="Fechar">{I("x")}</button>'
s = swap(s, '<section class="sheet" id="sheet"', '<div class="toast"', f'''<section class="sheet" id="sheet" hidden role="dialog" aria-modal="true" aria-labelledby="f-title">
  <header class="sh-head" id="sh-head" data-tipo="despesa">
    <span class="grab" aria-hidden="true"></span>
    <div class="sh-top"><h2 class="sh-title" id="f-title">Novo lançamento</h2>{X}</div>
    <div class="seg" id="f-tipo" role="group" aria-label="Tipo">
      <button data-ftipo="despesa" aria-pressed="true">{I('down')}Despesa</button>
      <button data-ftipo="receita" aria-pressed="false">{I('up')}Receita</button>
    </div>
    <div class="amount">
      <label for="f-valor" id="f-valor-lbl">Valor da despesa</label>
      <input id="f-valor" type="text" inputmode="numeric" autocomplete="off" value="R$ 0,00">
    </div>
  </header>
  <div class="sh-body">
    <div class="voice-note" id="f-voice" hidden>{I('mic')}<span id="f-voice-txt"></span></div>
    <div class="group">
      <div class="field switch-row">
        <span class="t" id="f-status-lbl">Pago</span>
        <label class="switch"><input type="checkbox" id="f-status" aria-labelledby="f-status-lbl"><span></span></label>
      </div>
      <button class="link" id="f-partial-btn" data-act="partial">+ Pagamento parcial</button>
      <div class="field" id="f-baixado-wrap">
        <label for="f-baixado" id="f-baixado-lbl">Valor já pago</label>
        <input id="f-baixado" type="text" inputmode="numeric" autocomplete="off" value="R$ 0,00">
        <p class="hint" id="f-restante"></p>
      </div>
      <div class="field" id="f-pendente-wrap" hidden>
        <label for="f-pendente">Pendente a receber</label>
        <input id="f-pendente" type="text" inputmode="numeric" autocomplete="off" value="R$ 0,00" aria-describedby="f-pendente-note">
        <p class="hint" id="f-pendente-note">Ao preencher o pendente, o valor já recebido é calculado automaticamente.</p>
      </div>
    </div>
    <div class="group">
      <div class="field">
        <label for="f-desc">Descrição</label>
        <input type="text" id="f-desc" placeholder="Ex.: Nome do cliente ou da conta" autocomplete="off">
      </div>
      <div class="field">
        <label for="f-data">Data</label>
        <div class="date-row">
          <input type="date" id="f-data">
          <button class="chip" data-act="hoje">Hoje</button>
          <button class="chip" data-act="ontem">Ontem</button>
        </div>
      </div>
    </div>
    <div class="group">
      <div class="field">
        <span class="fl">Categoria</span>
        <div class="chips" id="f-cats"></div>
      </div>
    </div>
    <div class="group" id="f-rep-wrap">
      <div class="field">
        <span class="fl">Repetição</span>
        <div class="seg" id="f-rep" role="group" aria-label="Repetição">
          <button data-rep="unica" aria-pressed="true">Única</button>
          <button data-rep="fixa" aria-pressed="false">Fixa mensal</button>
          <button data-rep="parc" aria-pressed="false">Parcelada</button>
        </div>
        <div class="parc-row" id="f-parc" hidden>
          <label>Total de parcelas<input type="number" id="f-ptotal" min="2" max="120" value="12"></label>
          <label>Começa na parcela<input type="number" id="f-pini" min="1" max="120" value="1"></label>
        </div>
        <p class="hint" id="f-rep-hint">Lança só nesta data.</p>
      </div>
    </div>
    <div class="group" id="f-info-wrap" hidden><div class="field"><div class="info" id="f-info"></div></div></div>
    <div class="group" id="f-scope-wrap" hidden>
      <div class="field">
        <span class="fl">Aplicar em</span>
        <div class="seg" id="f-scope" role="group" aria-label="Aplicar em">
          <button data-scope="este" aria-pressed="true">Só este</button>
          <button data-scope="prox" aria-pressed="false">Este e os próximos</button>
        </div>
      </div>
    </div>
    <div class="group">
      <div class="field">
        <label for="f-obs">Observações</label>
        <textarea id="f-obs" rows="2" placeholder="Opcional"></textarea>
      </div>
    </div>
  </div>
  <footer class="sh-foot">
    <div class="err" id="f-err" hidden></div>
    <div class="confirm" id="f-confirm" hidden>
      <div id="f-confirm-txt">Excluir este lançamento?</div>
      <div class="acts"><button class="btn small back" data-act="del-no">Voltar</button><button class="btn small del" data-act="del-yes">Excluir</button></div>
    </div>
    <div class="confirm ask" id="f-ask" hidden>
      <div id="f-ask-txt"></div>
      <div class="acts"><button class="btn small back" id="ask-este" data-act="ask-este">Só este mês</button><button class="btn small primary" id="ask-prox" data-act="ask-prox">Este mês e os próximos</button></div>
      <button class="btn small" data-act="ask-no" style="color:var(--muted)">Voltar</button>
    </div>
    <button class="btn primary" data-act="save">Salvar</button>
    <button class="btn danger" data-act="del" id="f-del" hidden>Excluir lançamento</button>
  </footer>
</section>

<section class="sheet" id="catsheet" hidden role="dialog" aria-modal="true" aria-labelledby="cs-title">
  <header class="sh-head neutral">
    <span class="grab" aria-hidden="true"></span>
    <div class="sh-top"><h2 class="sh-title" id="cs-title">Categorias</h2>{X}</div>
    <div class="seg" id="cs-tipo" role="group" aria-label="Tipo">
      <button data-cst="despesa" aria-pressed="true">Despesas</button>
      <button data-cst="receita" aria-pressed="false">Receitas</button>
    </div>
  </header>
  <div class="sh-body">
    <div class="group">
      <div class="catlist" id="cs-list"></div>
      <div class="addcat"><input id="cs-new" type="text" placeholder="Nova categoria" autocomplete="off"><button class="btn small primary" data-act="cs-add">Adicionar</button></div>
    </div>
    <p class="hint">Toque na cor para trocar. Lançamentos de uma categoria excluída aparecem como "Sem categoria".</p>
  </div>
  <footer class="sh-foot">
    <div class="err" id="cs-err" hidden></div>
    <button class="btn primary" data-act="cs-save">Salvar categorias</button>
  </footer>
</section>

<section class="sheet" id="clisheet" hidden role="dialog" aria-modal="true" aria-labelledby="cl-title">
  <header class="sh-head neutral">
    <span class="grab" aria-hidden="true"></span>
    <div class="sh-top"><h2 class="sh-title" id="cl-title">Novo cliente</h2>{X}</div>
  </header>
  <div class="sh-body">
    <div class="group">
      <div class="field">
        <label for="cl-nome">Nome no app</label>
        <input type="text" id="cl-nome" placeholder="Ex.: Nome do cliente" autocomplete="off">
        <p class="hint">Use o mesmo nome dos lançamentos para ver quanto o cliente já pagou no ano.</p>
      </div>
      <div class="field"><label for="cl-razao">Razão social</label><input type="text" id="cl-razao" autocomplete="off"></div>
    </div>
    <div class="group">
      <div class="field">
        <span class="fl">CNPJs</span>
        <div id="cl-cnpjs" style="display:flex;flex-direction:column;gap:8px"></div>
        <button class="link" data-act="cl-add-cnpj">+ Adicionar CNPJ</button>
      </div>
    </div>
    <div class="group">
      <div class="field"><label for="cl-obs">Observações</label><textarea id="cl-obs" rows="2" placeholder="Contato, e-mail, endereço..."></textarea></div>
    </div>
  </div>
  <footer class="sh-foot">
    <div class="err" id="cl-err" hidden></div>
    <div class="confirm" id="cl-confirm" hidden>
      <div>Excluir este cliente e os CNPJs dele?</div>
      <div class="acts"><button class="btn small back" data-act="cl-del-no">Voltar</button><button class="btn small del" data-act="cl-del-yes">Excluir</button></div>
    </div>
    <button class="btn primary" data-act="cl-save">Salvar cliente</button>
    <button class="btn danger" data-act="cl-del" id="cl-del" hidden>Excluir cliente</button>
  </footer>
</section>

<section class="sheet" id="paymentsheet" hidden role="dialog" aria-modal="true" aria-labelledby="payment-title">
  <header class="sh-head" id="payment-head">
    <span class="grab" aria-hidden="true"></span>
    <div class="sh-top"><div><h2 class="sh-title" id="payment-title">Registrar pagamento</h2><span class="sh-sub" id="payment-name"></span></div>{X}</div>
  </header>
  <div class="sh-body">
    <div class="payment-summary" id="payment-summary"></div>
    <div class="group amount-box" id="payment-input-wrap">
      <label for="payment-value" id="payment-value-label">Valor pago agora</label>
      <input type="text" inputmode="numeric" autocomplete="off" id="payment-value">
      <p class="hint">Informe apenas o valor desta vez. Ele será somado ao que já foi registrado.</p>
    </div>
    <p class="err" id="payment-error" hidden role="alert"></p>
  </div>
  <footer class="sh-foot">
    <div class="confirm" id="payment-confirm" hidden><div>Remover todo o valor já registrado neste lançamento?</div><div class="acts"><button class="btn small back" data-act="payment-reset-no">Voltar</button><button class="btn small del" data-act="payment-reset-yes">Zerar</button></div></div>
    <button class="btn primary" data-act="payment-save" id="payment-save">Registrar pagamento</button>
    <button class="btn danger" data-act="payment-reset" id="payment-reset">Zerar valor já pago</button>
  </footer>
</section>

<section class="sheet" id="voicesheet" hidden role="dialog" aria-modal="true" aria-labelledby="v-title">
  <header class="sh-head neutral">
    <span class="grab" aria-hidden="true"></span>
    <div class="sh-top"><h2 class="sh-title" id="v-title">Lançar por voz</h2>{X}</div>
  </header>
  <div class="sh-body">
    <div class="voice-box" id="v-box">
      <button class="mic" data-act="v-mic" aria-label="Falar">{I('mic')}</button>
      <div class="voice-status" id="v-status" aria-live="polite">Toque no microfone e fale</div>
      <textarea id="v-text" rows="2" placeholder="Ou escreva: recebi 800 do Aurélio"></textarea>
      <div class="voice-ex">Exemplos:<br><i>recebi 800 do Aurélio</i> <i>paguei 150 de luz ontem</i><br><i>vou pagar 1.200 de aluguel dia 10</i></div>
    </div>
  </div>
  <footer class="sh-foot"><button class="btn primary" data-act="v-use">Preencher lançamento</button></footer>
</section>
''', 'pop-ups')

# ---------- JS: só exibição ----------
s = rep(s, "document.querySelector('.period').hidden=isCli; $('sum').hidden=isCli;",
        "document.querySelector('.overview').hidden=isCli;", 'render: esconder resumo em Clientes')

# Resumo: mesmos números de antes (t.rec, t.recOk, t.des, t.desOk e saldo = recebido - pago), novo desenho.
i = s.index('function renderSummary(occ){'); j = s.index('function stPill(o){')
s = s[:i] + '''function renderSummary(occ){
  const t=totals(occ), sr=t.recOk-t.desOk;
  const pct=(a,b)=>b?Math.round(a/b*100):0;
  const ready=loaded.lanc&&loaded.fixas;
  const v=x=>ready?brl(x):'...';
  const per={mes:'no mês',tri:'no trimestre',sem:'no semestre',ano:'no ano'}[S.gran];
  $('sum').innerHTML=`<div class="bal" aria-live="polite" aria-atomic="true">
    <span class="bal-lbl">Saldo atual</span>
    <span class="bal-val money ${sr<0?'neg':''}">${v(sr)}</span>
    <span class="bal-cap">O que já entrou menos o que já saiu ${per}</span></div>`;
  const row=(cls,icon,lbl,total,done,doneLbl,restLbl)=>`<div class="flow-row ${cls}">
    <span class="fic">${icon}</span>
    <div class="flow-main">
      <div class="flow-top"><span class="flow-lbl">${lbl}</span><span class="flow-v money">${v(total)}</span></div>
      <div class="flow-bar" aria-hidden="true"><span style="width:${pct(done,total)}%"></span></div>
      <div class="flow-d"><span>${doneLbl} <b class="money">${v(done)}</b></span><span>${restLbl} <b class="money">${v(total-done)}</b></span></div>
    </div></div>`;
  $('flow').innerHTML=row('in',ICON_UP,'Receitas',t.rec,t.recOk,'Recebido','A receber')
    +row('out',ICON_DOWN,'Despesas',t.des,t.desOk,'Pago','Não pago');
}
''' + s[j:]

s = rep(s, "const $=id=>document.getElementById(id);",
        "const $=id=>document.getElementById(id);\n"
        f"const ICON_UP='{I('up')}', ICON_DOWN='{I('down')}', ICON_EYE='{I('eye')}', ICON_EYEOFF='{I('eyeoff')}';",
        'ícones no JS')

# Pagamento parcial só aparece quando precisa (os campos e valores continuam os mesmos).
s = rep(s, "$('f-pendente').setAttribute('aria-invalid',String(F.tipo==='receita'&&F.pendente>F.valor));\n}",
        "$('f-pendente').setAttribute('aria-invalid',String(F.tipo==='receita'&&F.pendente>F.valor));\n  partialVis();\n}\n"
        "function partialVis(){\n"
        "  const full=$('f-status').checked, show=!full&&(F.showPartial||F.baixado>0);\n"
        "  $('f-baixado-wrap').hidden=!show; $('f-pendente-wrap').hidden=!show||F.tipo!=='receita';\n"
        "  $('f-restante').hidden=F.tipo==='receita';\n"
        "  const b=$('f-partial-btn'); b.hidden=full||show; b.textContent=F.tipo==='receita'?'+ Recebimento parcial':'+ Pagamento parcial';\n"
        "}", 'parcial')
s = rep(s, "  const list=cats()[t]||[]; if(!list.find(c=>c.id===F.cat)) F.cat=list[0]?.id||null;\n  renderFCats();\n}",
        "  const list=cats()[t]||[]; if(!list.find(c=>c.id===F.cat)) F.cat=list[0]?.id||null;\n  renderFCats(); partialVis();\n}", 'setFTipo')
s = rep(s, "F.editing=o;F.baixado=0;F.pendente=0;F.receiptBasis='received';$('f-status').checked=false;",
        "F.editing=o;F.baixado=0;F.pendente=0;F.receiptBasis='received';$('f-status').checked=false;F.showPartial=false;\n"
        "  $('f-title').textContent=o?'Editar lançamento':'Novo lançamento';$('f-voice').hidden=true;", 'título do pop-up')

s = rep(s, "  else if(act==='new') {",
        "  else if(act==='new-rec'||act==='new-des'){ openSheet(null); setFTipo(act==='new-rec'?'receita':'despesa'); }\n"
        "  else if(act==='partial'){ F.showPartial=true; partialVis(); $('f-baixado').focus(); }\n"
        "  else if(act==='eye') setHide(!document.documentElement.classList.contains('hidev'));\n"
        "  else if(act==='voice') openVoice();\n"
        "  else if(act==='v-mic'){ if(vListening){ try{vRec.stop();}catch(_){} } else startVoice(); }\n"
        "  else if(act==='v-use') useVoice();\n"
        "  else if(act==='new') {", 'novas ações')
s = rep(s, "function closeSheets(){ $('scrim').hidden=true; $('sheet').hidden=true; $('catsheet').hidden=true; $('clisheet').hidden=true; $('paymentsheet').hidden=true; }",
        "function closeSheets(){ $('scrim').hidden=true; $('sheet').hidden=true; $('catsheet').hidden=true; $('clisheet').hidden=true; $('paymentsheet').hidden=true; $('voicesheet').hidden=true; stopVoice(); }", 'fechar voz')

s = rep(s, "boot();\n})();", r'''/* ---------- restaurar backup: lê o arquivo baixado pelo botão Backup e grava igual a um salvamento normal ---------- */
$('restore-btn').addEventListener('click',()=>{ $('restore-file').value=''; $('restore-file').click(); });
$('restore-file').addEventListener('change',async e=>{
  const f=e.target.files&&e.target.files[0]; if(!f)return;
  let o; try{ o=JSON.parse(await f.text()); }catch(_){ toast('Esse arquivo não é um backup do DinDin.'); return; }
  if(o&&o.data&&o.data.lanc) o=o.data;
  const ok=k=>o&&o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k]);
  if(!['lanc','fixas','clientes'].every(ok)){ toast('Esse arquivo não é um backup do DinDin.'); return; }
  const n=Object.keys(o.lanc).length, nf=Object.keys(o.fixas).length;
  if(!confirm('Restaurar o backup "'+f.name+'"?\n\n'+n+' lançamentos e '+nf+' despesas fixas vão SUBSTITUIR todos os dados atuais.\n\nOs dados atuais ficam guardados no servidor como cópia de segurança.')) return;
  await saveQueue;
  try{ await cloudLoad(); }catch(_){ toast('Sem conexão. Tente de novo.'); return; }
  run(async()=>{ hydrate({lanc:o.lanc,fixas:o.fixas,cats:o.cats||null,clientes:o.clientes}); },'Backup restaurado: '+n+' lançamentos');
});
/* ---------- ocultar valores e arrastar pop-up para fechar (só visual) ---------- */
function setHide(on){
  document.documentElement.classList.toggle('hidev',on);
  const b=$('eye'); b.setAttribute('aria-pressed',on); b.setAttribute('aria-label',on?'Mostrar valores':'Ocultar valores'); b.innerHTML=on?ICON_EYEOFF:ICON_EYE;
  try{localStorage.setItem('dindin-ocultar',on?'1':'0');}catch(_){}
}
try{ if(localStorage.getItem('dindin-ocultar')==='1') setHide(true); }catch(_){}
(()=>{let d=null;
  document.addEventListener('touchstart',e=>{
    if(window.matchMedia('(min-width:1000px)').matches)return;
    const h=e.target.closest('.sheet .sh-head'); if(!h||e.target.closest('input,button,textarea,select,.seg'))return;
    const sh=h.closest('.sheet'); d={sh,y0:e.touches[0].clientY,dy:0}; sh.style.transition='none';
  },{passive:true});
  document.addEventListener('touchmove',e=>{ if(!d)return; d.dy=Math.max(0,e.touches[0].clientY-d.y0); d.sh.style.transform=`translateY(${d.dy}px)`; },{passive:true});
  const end=()=>{ if(!d)return; const {sh,dy}=d; d=null; sh.style.transition='transform .28s cubic-bezier(.32,.72,0,1)';
    if(dy>110){ sh.style.transform='translateY(100%)'; setTimeout(()=>{ sh.style.transform=''; sh.style.transition=''; const c=sh.querySelector('[data-act="close"]'); if(c)c.click(); },220); }
    else { sh.style.transform=''; setTimeout(()=>{sh.style.transition='';},300); } };
  document.addEventListener('touchend',end); document.addEventListener('touchcancel',end);
})();
''' + open(os.path.join(ROOT, 'voz.js'), encoding='utf-8').read() + '''
boot();
})();''', 'final do script')

# ---------- CSS ----------
css = open(os.path.join(ROOT, 'redesign.css'), encoding='utf-8').read()
k = s.rindex('</style>')
s = s[:k] + '\n' + css + '\n' + s[k:]

# não aparecer no Google
s = rep(s, '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
        '<meta name="robots" content="noindex, nofollow, noarchive">', 'noindex')

open(SAIDA, 'w', encoding='utf-8', newline='\n').write(s)
print(os.path.basename(SAIDA), 'gerado')
