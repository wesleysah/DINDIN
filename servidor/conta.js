/* Minha conta: aparece para todo mundo, com o botão de sair.
   Só o dono vê a parte de convidar pessoas (gerar link, pausar ou liberar acesso); o servidor
   também recusa esses pedidos de quem não é o dono. Cada convidado tem um DinDin só dele. */
(() => {
  const CONTA = window.DINDIN_CONTA || {};
  const DONO = CONTA.dono === true;
  const ICONE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></svg>';
  const css = document.createElement('style');
  css.textContent = `
.pp-scrim{position:fixed;inset:0;z-index:60;background:rgba(6,14,10,.5);backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px)}
.pp{position:fixed;left:0;right:0;bottom:0;z-index:61;max-width:560px;margin:0 auto;max-height:92dvh;overflow:auto;background:var(--bg,#fff);color:var(--fg,#111);
  border-radius:28px 28px 0 0;padding:20px 20px calc(24px + env(safe-area-inset-bottom));box-shadow:0 -20px 50px rgba(0,0,0,.25);display:flex;flex-direction:column;gap:14px}
@media (min-width:700px){.pp{top:50%;bottom:auto;left:50%;right:auto;width:520px;transform:translate(-50%,-50%);border-radius:24px}}
.pp[hidden],.pp-scrim[hidden]{display:none}
.pp-top{display:flex;align-items:center;justify-content:space-between;gap:12px}
.pp h2{margin:0;font-size:22px;font-weight:800;letter-spacing:-.02em}
.pp-x{width:40px;height:40px;border-radius:50%;border:0;background:var(--surface,#eee);color:var(--fg,#111);font-size:22px;line-height:1;cursor:pointer}
.pp p{margin:0;color:var(--muted,#666);font-size:14.5px;line-height:1.45}
.pp-btn{font:inherit;font-weight:700;font-size:16px;min-height:52px;border:0;border-radius:16px;background:var(--accent,#00873C);color:var(--accent-fg,#fff);cursor:pointer;padding:0 18px}
.pp-btn.sec{background:var(--accent-soft,#E0F2E7);color:var(--fg,#111)}
.pp-btn:active{transform:scale(.98)}
.pp-btn:disabled{opacity:.6}
.pp-link{display:flex;flex-direction:column;gap:10px;padding:14px;border-radius:18px;background:var(--surface,#f4f4f4)}
.pp-link input{font:inherit;font-size:14px;width:100%;padding:12px;border-radius:12px;border:1.5px solid var(--line,#ddd);background:var(--bg,#fff);color:var(--fg,#111)}
.pp-row{display:flex;gap:10px}.pp-row .pp-btn{flex:1}
.pp h3{margin:6px 0 0;font-size:15px;font-weight:700}
.pp ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.pp li{display:flex;align-items:center;gap:8px;padding:12px 14px;border-radius:16px;background:var(--surface,#f4f4f4)}
.pp li .n{flex:1;min-width:0}
.pp li b{display:block;font-size:15.5px;overflow:hidden;text-overflow:ellipsis}
.pp li small{color:var(--muted,#666);font-size:13px}
.pp li button{flex:none;font:inherit;font-size:13.5px;font-weight:700;border:0;border-radius:12px;padding:9px 12px;cursor:pointer;background:var(--accent-soft,#E0F2E7);color:var(--fg,#111)}
.pp li.pausado b{opacity:.55}
.pp .ok{color:var(--accent,#00873C);font-weight:700;font-size:14px}
.pp-sec{display:flex;flex-direction:column;gap:14px;padding-top:14px;border-top:1px solid var(--line,#e5e5e5)}
.pp-sec h3{margin:0;font-size:17px}
.pp form{margin:0;padding-top:14px;border-top:1px solid var(--line,#e5e5e5)}
.pp-btn.sair{width:100%;background:var(--surface,#f4f4f4);color:#C62828;box-shadow:none}`;
  document.head.appendChild(css);

  const scrim = document.createElement('div'); scrim.className = 'pp-scrim'; scrim.hidden = true;
  const box = document.createElement('section'); box.className = 'pp'; box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'pp-t');
  box.innerHTML = `
    <div class="pp-top"><h2 id="pp-t">Minha conta</h2><button class="pp-x" type="button" aria-label="Fechar">×</button></div>
    <p>Você entrou como <b id="pp-eu"></b>.</p>
    <div class="pp-sec" id="pp-dono">
    <h3>Convidar pessoas</h3>
    <p>Mande um link para alguém ter o próprio DinDin. Cada pessoa começa com o app vazio e só vê os números dela. Ninguém vê os seus.</p>
    <button class="pp-btn" type="button" id="pp-gerar">Gerar link de convite</button>
    <div class="pp-link" id="pp-link" hidden>
      <input id="pp-url" readonly aria-label="Link de convite">
      <div class="pp-row"><button class="pp-btn sec" type="button" id="pp-copiar">Copiar</button><button class="pp-btn" type="button" id="pp-enviar">Enviar</button></div>
      <p id="pp-info"></p>
    </div>
    <h3>Quem já tem acesso</h3>
    <ul id="pp-lista"></ul>
    <p id="pp-abertos"></p>
    </div>
    <form method="post" action="/sair" id="pp-sair"><button class="pp-btn sair" type="submit">Sair deste aparelho</button></form>`;
  document.body.append(scrim, box);
  const $p = (id) => box.querySelector('#' + id);
  $p('pp-eu').textContent = CONTA.usuario || '';
  if (!DONO) $p('pp-dono').remove();
  $p('pp-sair').addEventListener('submit', (e) => {
    if (!confirm('Sair do DinDin neste aparelho? Para voltar, você vai precisar do usuário e da senha.')) e.preventDefault();
  });

  const api = async (url, opts = {}) => {
    const r = await fetch(url, { credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, ...opts });
    if (!r.ok) throw new Error(String(r.status));
    return r.json();
  };
  const data = (iso) => { try { return new Date(iso).toLocaleDateString('pt-BR'); } catch (_) { return ''; } };

  async function carregar() {
    const lista = $p('pp-lista');
    try {
      const r = await api('/api/pessoas');
      lista.textContent = '';
      if (!r.pessoas.length) {
        const li = document.createElement('li'); li.innerHTML = '<div class="n"><small>Ninguém ainda.</small></div>'; lista.append(li);
      }
      for (const p of r.pessoas) {
        const li = document.createElement('li'); if (p.bloqueado) li.className = 'pausado';
        const n = document.createElement('div'); n.className = 'n';
        const b = document.createElement('b'); b.textContent = p.login;
        const s = document.createElement('small'); s.textContent = (p.bloqueado ? 'Acesso pausado · ' : '') + 'desde ' + data(p.criadoEm);
        n.append(b, s);
        const ns = document.createElement('button'); ns.type = 'button'; ns.textContent = 'Nova senha';
        ns.addEventListener('click', async () => {
          ns.disabled = true;
          try {
            const r = await api('/api/pessoas/' + encodeURIComponent(p.login) + '/senha', { method: 'POST', body: '{}' });
            mostrarLink(r.link, `Mande este link para ${p.login} criar uma senha nova. Vale por ${r.dias} dias e uma vez só. Os lançamentos dessa pessoa continuam guardados.`,
              `Aqui está o link para você criar uma senha nova no DinDin (usuário ${p.login}):`);
          } catch (_) { alert('Não consegui gerar o link. Tente de novo.'); }
          ns.disabled = false;
        });
        const bt = document.createElement('button'); bt.type = 'button'; bt.textContent = p.bloqueado ? 'Liberar' : 'Pausar';
        bt.addEventListener('click', async () => {
          const pausar = !p.bloqueado;
          if (pausar && !confirm(`Pausar o acesso de ${p.login}? Os dados dessa pessoa ficam guardados e você pode liberar depois.`)) return;
          bt.disabled = true;
          try { await api('/api/pessoas/' + encodeURIComponent(p.login), { method: 'PUT', body: JSON.stringify({ bloqueado: pausar }) }); }
          catch (_) { alert('Não deu certo. Tente de novo.'); }
          carregar();
        });
        li.append(n, ns, bt); lista.append(li);
      }
      $p('pp-abertos').textContent = r.convitesAbertos ? `Links enviados e ainda não usados: ${r.convitesAbertos}.` : '';
    } catch (_) {
      lista.innerHTML = '<li><div class="n"><small>Não consegui carregar a lista. Feche e abra de novo.</small></div></li>';
    }
  }

  let link = '', textoEnvio = '';
  const CONVITE_TXT = 'Te convidei para usar o DinDin, um app para controlar o seu dinheiro. Abra o link e crie o seu acesso:';
  function mostrarLink(url, info, texto) {
    link = url; textoEnvio = texto;
    $p('pp-url').value = url; $p('pp-info').textContent = info; $p('pp-link').hidden = false;
    $p('pp-link').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  if (DONO) $p('pp-gerar').addEventListener('click', async (e) => {
    const bt = e.currentTarget; bt.disabled = true;
    try {
      const r = await api('/api/convites', { method: 'POST', body: '{}' });
      mostrarLink(r.link, `Este link vale por ${r.dias} dias e serve para uma pessoa só. Para convidar outra, gere outro link.`, CONVITE_TXT);
      bt.textContent = 'Gerar outro link';
      carregar();
    } catch (_) { alert('Não consegui gerar o link. Tente de novo.'); }
    bt.disabled = false;
  });
  if (DONO) $p('pp-copiar').addEventListener('click', async (e) => {
    const bt = e.currentTarget;
    try { await navigator.clipboard.writeText(link); }
    catch (_) { $p('pp-url').select(); document.execCommand('copy'); }
    bt.textContent = 'Copiado!'; setTimeout(() => { bt.textContent = 'Copiar'; }, 1800);
  });
  if (DONO) $p('pp-enviar').addEventListener('click', async () => {
    const texto = textoEnvio || CONVITE_TXT;
    if (navigator.share) { try { await navigator.share({ title: 'Convite para o DinDin', text: texto, url: link }); return; } catch (err) { if (err && err.name === 'AbortError') return; } }
    window.open('https://wa.me/?text=' + encodeURIComponent(texto + ' ' + link), '_blank', 'noopener');
  });

  const abrir = () => {
    scrim.hidden = false; box.hidden = false;
    if (DONO) { $p('pp-link').hidden = true; $p('pp-gerar').textContent = 'Gerar link de convite'; carregar(); }
  };
  const fechar = () => { scrim.hidden = true; box.hidden = true; };
  scrim.addEventListener('click', fechar);
  box.querySelector('.pp-x').addEventListener('click', fechar);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden) fechar(); });

  const acts = document.querySelector('.top-acts');
  if (acts) {
    const bt = document.createElement('button');
    bt.className = 'ibtn'; bt.type = 'button'; bt.id = 'conta-btn';
    bt.setAttribute('aria-label', 'Minha conta'); bt.title = 'Minha conta';
    bt.innerHTML = ICONE;
    bt.addEventListener('click', abrir);
    acts.append(bt);
  }
})();
