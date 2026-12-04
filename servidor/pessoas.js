/* Pessoas: só aparece para o dono. Gera links de convite e pausa ou libera o acesso de quem já entrou.
   Cada pessoa convidada tem um DinDin só dela, que começa vazio. */
(() => {
  const ICONE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6"/><path d="M22 11h-6"/></svg>';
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
.pp li{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:16px;background:var(--surface,#f4f4f4)}
.pp li .n{flex:1;min-width:0}
.pp li b{display:block;font-size:15.5px;overflow:hidden;text-overflow:ellipsis}
.pp li small{color:var(--muted,#666);font-size:13px}
.pp li button{font:inherit;font-size:14px;font-weight:700;border:0;border-radius:12px;padding:9px 12px;cursor:pointer;background:var(--accent-soft,#E0F2E7);color:var(--fg,#111)}
.pp li.pausado b{opacity:.55}
.pp .ok{color:var(--accent,#00873C);font-weight:700;font-size:14px}`;
  document.head.appendChild(css);

  const scrim = document.createElement('div'); scrim.className = 'pp-scrim'; scrim.hidden = true;
  const box = document.createElement('section'); box.className = 'pp'; box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'pp-t');
  box.innerHTML = `
    <div class="pp-top"><h2 id="pp-t">Pessoas</h2><button class="pp-x" type="button" aria-label="Fechar">×</button></div>
    <p>Mande um link para alguém ter o próprio DinDin. Cada pessoa começa com o app vazio e só vê os números dela. Ninguém vê os seus.</p>
    <button class="pp-btn" type="button" id="pp-gerar">Gerar link de convite</button>
    <div class="pp-link" id="pp-link" hidden>
      <input id="pp-url" readonly aria-label="Link de convite">
      <div class="pp-row"><button class="pp-btn sec" type="button" id="pp-copiar">Copiar</button><button class="pp-btn" type="button" id="pp-enviar">Enviar</button></div>
      <p id="pp-info"></p>
    </div>
    <h3>Quem já tem acesso</h3>
    <ul id="pp-lista"></ul>
    <p id="pp-abertos"></p>`;
  document.body.append(scrim, box);
  const $p = (id) => box.querySelector('#' + id);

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
        const bt = document.createElement('button'); bt.type = 'button'; bt.textContent = p.bloqueado ? 'Liberar' : 'Pausar';
        bt.addEventListener('click', async () => {
          const pausar = !p.bloqueado;
          if (pausar && !confirm(`Pausar o acesso de ${p.login}? Os dados dessa pessoa ficam guardados e você pode liberar depois.`)) return;
          bt.disabled = true;
          try { await api('/api/pessoas/' + encodeURIComponent(p.login), { method: 'PUT', body: JSON.stringify({ bloqueado: pausar }) }); }
          catch (_) { alert('Não deu certo. Tente de novo.'); }
          carregar();
        });
        li.append(n, bt); lista.append(li);
      }
      $p('pp-abertos').textContent = r.convitesAbertos ? `Links enviados e ainda não usados: ${r.convitesAbertos}.` : '';
    } catch (_) {
      lista.innerHTML = '<li><div class="n"><small>Não consegui carregar a lista. Feche e abra de novo.</small></div></li>';
    }
  }

  let link = '';
  $p('pp-gerar').addEventListener('click', async (e) => {
    const bt = e.currentTarget; bt.disabled = true;
    try {
      const r = await api('/api/convites', { method: 'POST', body: '{}' });
      link = r.link;
      $p('pp-url').value = link;
      $p('pp-info').textContent = `Este link vale por ${r.dias} dias e serve para uma pessoa só. Para convidar outra, gere outro link.`;
      $p('pp-link').hidden = false;
      bt.textContent = 'Gerar outro link';
      carregar();
    } catch (_) { alert('Não consegui gerar o link. Tente de novo.'); }
    bt.disabled = false;
  });
  $p('pp-copiar').addEventListener('click', async (e) => {
    const bt = e.currentTarget;
    try { await navigator.clipboard.writeText(link); }
    catch (_) { $p('pp-url').select(); document.execCommand('copy'); }
    bt.textContent = 'Copiado!'; setTimeout(() => { bt.textContent = 'Copiar'; }, 1800);
  });
  $p('pp-enviar').addEventListener('click', async () => {
    const texto = 'Te convidei para usar o DinDin, um app para controlar o seu dinheiro. Abra o link e crie o seu acesso:';
    if (navigator.share) { try { await navigator.share({ title: 'Convite para o DinDin', text: texto, url: link }); return; } catch (err) { if (err && err.name === 'AbortError') return; } }
    window.open('https://wa.me/?text=' + encodeURIComponent(texto + ' ' + link), '_blank', 'noopener');
  });

  const abrir = () => { scrim.hidden = false; box.hidden = false; $p('pp-link').hidden = true; $p('pp-gerar').textContent = 'Gerar link de convite'; carregar(); };
  const fechar = () => { scrim.hidden = true; box.hidden = true; };
  scrim.addEventListener('click', fechar);
  box.querySelector('.pp-x').addEventListener('click', fechar);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden) fechar(); });

  const acts = document.querySelector('.top-acts');
  if (acts) {
    const bt = document.createElement('button');
    bt.className = 'ibtn'; bt.type = 'button'; bt.id = 'pessoas-btn';
    bt.setAttribute('aria-label', 'Convidar pessoas'); bt.title = 'Convidar pessoas';
    bt.innerHTML = ICONE;
    bt.addEventListener('click', abrir);
    acts.prepend(bt);
  }
})();
