/* Minha conta: aparece para todo mundo, com o botão de sair.
   O dono vê só a parte de convidar (gerar link). Ele não vê quem entrou nem nada das contas.
   O convidado pode trocar o e-mail da conta (o e-mail serve para receber o código de senha nova).
   O servidor também recusa esses pedidos de quem não tem direito. */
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
.pp[hidden],.pp-scrim[hidden],.pp [hidden]{display:none}
.pp-top{display:flex;align-items:center;justify-content:space-between;gap:12px}
.pp h2{margin:0;font-size:22px;font-weight:800;letter-spacing:-.02em}
.pp-x{width:40px;height:40px;border-radius:50%;border:0;background:var(--surface,#eee);color:var(--fg,#111);font-size:22px;line-height:1;cursor:pointer}
.pp p{margin:0;color:var(--muted,#666);font-size:14.5px;line-height:1.45}
.pp p b{color:var(--fg,#111);word-break:break-all}
.pp-btn{font:inherit;font-weight:700;font-size:16px;min-height:52px;border:0;border-radius:16px;background:var(--accent,#00873C);color:var(--accent-fg,#fff);cursor:pointer;padding:0 18px}
.pp-btn.sec{background:var(--accent-soft,#E0F2E7);color:var(--fg,#111)}
.pp-btn:active{transform:scale(.98)}
.pp-btn:disabled{opacity:.6}
.pp-link{display:flex;flex-direction:column;gap:10px;padding:14px;border-radius:18px;background:var(--surface,#f4f4f4)}
.pp input{font:inherit;font-size:16px;width:100%;padding:12px 14px;border-radius:12px;border:1.5px solid var(--line,#ddd);background:var(--bg,#fff);color:var(--fg,#111)}
.pp-link input{font-size:14px}
.pp label{font-size:13px;font-weight:600;color:var(--muted,#666);margin-bottom:-6px}
.pp-row{display:flex;gap:10px}.pp-row .pp-btn{flex:1}
.pp-sec{display:flex;flex-direction:column;gap:14px;padding-top:14px;border-top:1px solid var(--line,#e5e5e5)}
.pp-sec h3{margin:0;font-size:17px;font-weight:700}
.pp .ok{color:var(--accent,#00873C);font-weight:700}
.pp .erro{color:#C62828;font-weight:600}
.pp form.sair{margin:0;padding-top:14px;border-top:1px solid var(--line,#e5e5e5)}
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
      <p>Mande um link para alguém ter o próprio DinDin. A pessoa cadastra o e-mail e a senha dela e começa com o app vazio. Cada um só vê os próprios números, e você não vê nada das contas de quem convidou.</p>
      <button class="pp-btn" type="button" id="pp-gerar">Gerar link de convite</button>
      <div class="pp-link" id="pp-link" hidden>
        <input id="pp-url" readonly aria-label="Link de convite">
        <div class="pp-row"><button class="pp-btn sec" type="button" id="pp-copiar">Copiar</button><button class="pp-btn" type="button" id="pp-enviar">Enviar</button></div>
        <p id="pp-info"></p>
      </div>
    </div>
    <div class="pp-sec" id="pp-email">
      <h3>Trocar e-mail</h3>
      <p>Se esquecer a senha, o código para criar outra chega neste e-mail.</p>
      <button class="pp-btn sec" type="button" id="pp-email-abrir">Trocar e-mail</button>
      <form id="pp-email-f" hidden>
        <div style="display:flex;flex-direction:column;gap:12px">
          <label for="pp-email-novo">E-mail novo</label>
          <input id="pp-email-novo" type="email" autocomplete="email" autocapitalize="none" spellcheck="false" required maxlength="200">
          <label for="pp-email-senha">Sua senha</label>
          <input id="pp-email-senha" type="password" autocomplete="current-password" required>
          <button class="pp-btn" type="submit">Salvar e-mail</button>
        </div>
      </form>
      <p id="pp-email-msg" aria-live="polite"></p>
    </div>
    <form method="post" action="/sair" class="sair" id="pp-sair"><button class="pp-btn sair" type="submit">Sair deste aparelho</button></form>`;
  document.body.append(scrim, box);
  const $p = (id) => box.querySelector('#' + id);
  $p('pp-eu').textContent = CONTA.usuario || '';
  if (DONO) $p('pp-email').remove(); else $p('pp-dono').remove();
  $p('pp-sair').addEventListener('submit', (e) => {
    if (!confirm('Sair do DinDin neste aparelho? Para voltar, você vai precisar do e-mail e da senha.')) e.preventDefault();
  });

  const api = async (url, opts = {}) => {
    const r = await fetch(url, { credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, ...opts });
    let corpo = {}; try { corpo = await r.json(); } catch (_) {}
    if (!r.ok) throw new Error(corpo.error && /\s/.test(corpo.error) ? corpo.error : 'Não deu certo. Tente de novo.');
    return corpo;
  };

  // Dono: gerar e mandar convite.
  let link = '';
  const CONVITE_TXT = 'Te convidei para usar o DinDin, um app para controlar o seu dinheiro. Abra o link e crie o seu acesso:';
  if (DONO) {
    $p('pp-gerar').addEventListener('click', async (e) => {
      const bt = e.currentTarget; bt.disabled = true;
      try {
        const r = await api('/api/convites', { method: 'POST', body: '{}' });
        link = r.link;
        $p('pp-url').value = link; $p('pp-link').hidden = false;
        $p('pp-info').textContent = `Este link vale por ${r.dias} dias e serve para uma pessoa só. Para convidar outra, gere outro link.`;
        $p('pp-link').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        bt.textContent = 'Gerar outro link';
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
      if (navigator.share) { try { await navigator.share({ title: 'Convite para o DinDin', text: CONVITE_TXT, url: link }); return; } catch (err) { if (err && err.name === 'AbortError') return; } }
      window.open('https://wa.me/?text=' + encodeURIComponent(CONVITE_TXT + ' ' + link), '_blank', 'noopener');
    });
  } else {
    // Convidado: trocar o e-mail (pede a senha atual).
    const f = $p('pp-email-f'), msg = $p('pp-email-msg');
    $p('pp-email-abrir').addEventListener('click', (e) => {
      e.currentTarget.hidden = true; f.hidden = false; msg.textContent = '';
      $p('pp-email-novo').focus();
    });
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const bt = f.querySelector('button'); bt.disabled = true; msg.className = ''; msg.textContent = '';
      try {
        const r = await api('/api/email', { method: 'PUT', body: JSON.stringify({ email: $p('pp-email-novo').value, senha: $p('pp-email-senha').value }) });
        CONTA.usuario = r.email; $p('pp-eu').textContent = r.email;
        try { localStorage.setItem('dindin_usuario', r.email); } catch (_) {}
        f.reset(); f.hidden = true; $p('pp-email-abrir').hidden = false;
        msg.className = 'ok'; msg.textContent = 'Pronto, e-mail trocado. Da próxima vez, entre com ele.';
      } catch (err) { msg.className = 'erro'; msg.textContent = err.message; }
      bt.disabled = false;
    });
  }

  const abrir = () => {
    scrim.hidden = false; box.hidden = false;
    if (DONO) { $p('pp-link').hidden = true; $p('pp-gerar').textContent = 'Gerar link de convite'; }
    else { $p('pp-email-f').hidden = true; $p('pp-email-abrir').hidden = false; $p('pp-email-msg').textContent = ''; }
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
