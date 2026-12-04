// DinDin Pessoal: servidor para a Hostinger (Node.js, sem dependências externas).
//
// - O dono entra com o usuário DINDIN_DONO (padrão "wesley") e a senha cujo hash está em
//   DINDIN_SENHA_HASH (gerada com `node criar-senha.mjs`). A senha em si nunca fica guardada.
// - O dono gera links de convite. Quem abre o link escolhe um usuário e uma senha e ganha um
//   DinDin vazio, só dele. Ninguém vê os dados de outra pessoa.
// - Os dados ficam em arquivos JSON FORA da pasta do site (DINDIN_DADOS, padrão ~/dindin-dados),
//   então uma nova publicação não apaga nada. Os do dono continuam em estado.json, como antes;
//   os de cada convidado ficam em pessoas/<usuário>/. Antes de cada gravação a versão anterior
//   vai para a pasta backups (guarda as últimas 200).
// - Mesmo formato e mesmas regras do app antigo: revisão para evitar conflito entre aparelhos,
//   conferência de origem, limite de 2 MB e validação do formato.
// - O site pede para não ser indexado (X-Robots-Tag, meta robots e robots.txt).
import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const PORTA = Number(process.env.PORT) || 3000;
const DADOS = process.env.DINDIN_DADOS || path.join(os.homedir(), 'dindin-dados');
const ESTADO = path.join(DADOS, 'estado.json');
const BACKUPS = path.join(DADOS, 'backups');
const PESSOAS = path.join(DADOS, 'pessoas');
const CONTAS = path.join(DADOS, 'contas.json');
const MAX_BACKUPS = 200;
const SESSAO_DIAS = 90;
const CONVITE_DIAS = 7;
const SENHA_DIAS = 3;
const NOINDEX = 'noindex, nofollow, noarchive';
const VAZIO = { lanc: {}, fixas: {}, cats: null, clientes: {} };
const DONO = (process.env.DINDIN_DONO || 'wesley').trim().toLowerCase();
const USUARIO_OK = /^[a-z0-9][a-z0-9_-]{2,19}$/;
// Voz: a gravação feita no app vira texto na ElevenLabs (Speech to Text). Só liga com a chave.
const vozChave = () => (process.env.ELEVENLABS_API_KEY || '').trim();
const VOZ_MODELO = (process.env.DINDIN_VOZ_MODELO || 'scribe_v2').trim();
const VOZ_POR_HORA = 60;
const RESERVADOS = new Set([DONO, 'admin', 'dono', 'root', 'dindin', 'sistema']);

const TELA = fs.readFileSync(path.join(AQUI, 'tela.html'), 'utf8');
const LOGIN = fs.readFileSync(path.join(AQUI, 'login.html'), 'utf8');
const CONVITE = fs.readFileSync(path.join(AQUI, 'convite.html'), 'utf8');
const CONTA_JS = fs.readFileSync(path.join(AQUI, 'conta.js'), 'utf8');
// A tela ganha o botão "Minha conta" (com Sair). A parte de convidar só aparece para o dono.
function telaDe(eu) {
  const conta = JSON.stringify({ usuario: eu.login, dono: eu.dono }).replace(/</g, '\\u003c');
  let tela = TELA.replace(/<\/body>(?![\s\S]*<\/body>)/, () => `<script>window.DINDIN_CONTA=${conta};</script>\n<script>${CONTA_JS}</script>\n</body>`);
  if (vozChave()) tela = tela.replace('</head>', () => '<script>window.DINDIN_VOZ_SERVIDOR=true;</script>\n</head>');
  return tela;
}

fs.mkdirSync(BACKUPS, { recursive: true, mode: 0o700 });
fs.mkdirSync(PESSOAS, { recursive: true, mode: 0o700 });

// Segredo das sessões: criado uma vez e guardado junto dos dados.
const SEGREDO_ARQ = path.join(DADOS, 'segredo-sessao');
let SEGREDO;
try { SEGREDO = fs.readFileSync(SEGREDO_ARQ); }
catch { SEGREDO = crypto.randomBytes(32); fs.writeFileSync(SEGREDO_ARQ, SEGREDO, { mode: 0o600 }); }

// Contas dos convidados e convites. Fica na memória e é gravado a cada mudança.
let contas = { usuarios: {}, convites: {} };
try { contas = { usuarios: {}, convites: {}, ...JSON.parse(fs.readFileSync(CONTAS, 'utf8')) }; }
catch (e) { if (e.code !== 'ENOENT') throw e; }

// Só as contas criadas por convite (nada herdado de Object, como "constructor").
const usuario = (login) => (Object.hasOwn(contas.usuarios, login) ? contas.usuarios[login] : undefined);
const senhaDono = () => (process.env.DINDIN_SENHA_HASH || '').trim();

function criaHash(senha) {
  const salt = crypto.randomBytes(16);
  return `scrypt:${salt.toString('hex')}:${crypto.scryptSync(String(senha), salt, 64).toString('hex')}`;
}
// Sempre roda o scrypt, mesmo sem hash, para não dar pista de quais usuários existem.
const HASH_FALSO = criaHash(crypto.randomBytes(12).toString('hex'));
function confere(hash, senha) {
  const valido = /^scrypt:[0-9a-f]+:[0-9a-f]+$/.test(hash || '');
  const [, saltHex, chaveHex] = (valido ? hash : HASH_FALSO).split(':');
  const esperado = Buffer.from(chaveHex, 'hex');
  const obtido = crypto.scryptSync(String(senha), Buffer.from(saltHex, 'hex'), esperado.length);
  return crypto.timingSafeEqual(esperado, obtido) && valido;
}

// Sessões. Dono: "validade.assinatura" (o mesmo formato de antes, então ninguém cai).
// Convidado: "usuário.validade.assinatura". Trocar a senha derruba as sessões daquela pessoa.
const hmac = (txt) => crypto.createHmac('sha256', SEGREDO).update(txt).digest('base64url');
const assinaDono = (validade) => hmac(validade + '|' + senhaDono());
const assinaPessoa = (login, validade) => hmac('u|' + login + '|' + validade + '|' + (usuario(login)?.hash || ''));
function criaSessao(login) {
  const validade = String(Date.now() + SESSAO_DIAS * 864e5);
  return login === DONO ? validade + '.' + assinaDono(validade) : `${login}.${validade}.${assinaPessoa(login, validade)}`;
}
const igual = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && crypto.timingSafeEqual(x, y); };
// Devolve quem está logado ({ login, dono }) ou null.
function quem(req) {
  const m = /(?:^|;\s*)dindin_sessao=([^;]+)/.exec(req.headers.cookie || '');
  if (!m) return null;
  const partes = m[1].split('.');
  if (partes.length === 2) {
    const [validade, sig] = partes;
    if (!senhaDono() || !(Number(validade) > Date.now()) || !igual(sig, assinaDono(validade))) return null;
    return { login: DONO, dono: true };
  }
  if (partes.length === 3) {
    const [login, validade, sig] = partes;
    const u = usuario(login);
    if (!u || u.bloqueado || !(Number(validade) > Date.now()) || !igual(sig, assinaPessoa(login, validade))) return null;
    return { login, dono: false };
  }
  return null;
}
const cookieSessao = (req, valor, idade) =>
  `dindin_sessao=${valor}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${idade}${local(req) ? '' : '; Secure'}`;

const hostDe = (req) => String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
const local = (req) => /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(hostDe(req));
function origemOk(req) {
  const o = req.headers.origin;
  if (!o) return false;
  try { return new URL(o).host === hostDe(req); } catch { return false; }
}
const ipDe = (req) => String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();

// Limite de tentativas (login e convite): 5 erros por IP a cada 15 minutos.
const tentativas = new Map();
function bloqueado(ip) {
  const t = tentativas.get(ip);
  return t && t.n >= 5 && t.ate > Date.now();
}
function erro(ip) {
  const t = tentativas.get(ip);
  if (!t || t.ate < Date.now()) tentativas.set(ip, { n: 1, ate: Date.now() + 15 * 6e4 });
  else t.n++;
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function envia(res, status, corpo, cab = {}) {
  res.writeHead(status, { 'X-Robots-Tag': NOINDEX, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', ...cab });
  res.end(corpo);
}
const json = (res, status, obj) =>
  envia(res, status, JSON.stringify(obj), { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store' });
const html = (res, status, corpo) =>
  envia(res, status, corpo, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
const aviso = (txt) => (txt ? `<p class="aviso" role="alert">${esc(txt)}</p>` : '');
const paginaLogin = (res, status, txt, usuario = '') =>
  html(res, status, LOGIN.replace('<!--AVISO-->', aviso(txt)).replace('{{USUARIO}}', esc(usuario)));
// A mesma página serve para o convite (criar acesso) e para o link de senha nova.
function paginaConvite(res, status, token, txt, usuario = '') {
  const c = conviteValido(token);
  const senhaNova = c?.tipo === 'senha';
  const t = senhaNova
    ? { titulo: 'Crie uma senha nova', sub: 'Seus lançamentos continuam guardados. Só a senha muda.', botao: 'Salvar senha nova', usuario: c.login }
    : { titulo: 'Você foi convidado', sub: 'Crie seu acesso ao DinDin. Seu app começa vazio e só você vê os seus números.', botao: 'Criar meu acesso', usuario };
  return html(res, c ? status : 410, CONVITE
    .replace('<!--AVISO-->', aviso(c ? txt : 'Este link não vale mais. Peça um link novo para quem te convidou.'))
    .replace('{{TITULO}}', esc(t.titulo)).replace('{{SUB}}', esc(t.sub)).replace('{{BOTAO}}', esc(t.botao))
    .replace('{{USUARIO}}', esc(t.usuario))
    .replace('{{USUARIO_FIXO}}', senhaNova ? 'readonly' : '')
    .replace('{{DICA}}', senhaNova ? 'hidden' : '')
    .replace('{{ACAO}}', '/convite/' + esc(token))
    .replace('{{FORM}}', c ? '' : 'hidden'));
}

const lerCorpo = (req, limite) => lerBytes(req, limite).then((b) => b.toString('utf8'));
function lerBytes(req, limite) {
  return new Promise((ok, falha) => {
    // Passou do limite: para de guardar, mas lê o resto para conseguir responder 413
    // (só corta a conexão se o envio for absurdamente maior).
    let tam = 0; const partes = [];
    const grande = () => Object.assign(new Error('grande'), { status: 413 });
    req.on('data', (c) => {
      tam += c.length;
      if (tam <= limite) partes.push(c);
      else if (tam > limite * 10) { falha(grande()); req.destroy(); }
    });
    req.on('end', () => (tam > limite ? falha(grande()) : ok(Buffer.concat(partes))));
    req.on('error', falha);
  });
}

// Onde ficam os dados de cada pessoa. Os do dono continuam no mesmo lugar de sempre.
function arquivosDe(login) {
  if (login === DONO) return { estado: ESTADO, backups: BACKUPS };
  const pasta = path.join(PESSOAS, login);
  return { estado: path.join(pasta, 'estado.json'), backups: path.join(pasta, 'backups') };
}

async function lerEstado(arq) {
  try { return JSON.parse(await fsp.readFile(arq.estado, 'utf8')); }
  catch (e) { if (e.code === 'ENOENT') return { data: VAZIO, revision: 0 }; throw e; }
}

async function gravarAtomico(arquivo, obj) {
  const tmp = arquivo + '.tmp';
  await fsp.writeFile(tmp, JSON.stringify(obj), { mode: 0o600 });
  await fsp.rename(tmp, arquivo);
}

// Gravações em fila: uma de cada vez.
let fila = Promise.resolve();
function naFila(tarefa) {
  const job = fila.then(tarefa);
  fila = job.catch(() => {});
  return job;
}
function gravar(arq, data, revisao) {
  return naFila(async () => {
    const atual = await lerEstado(arq);
    if (atual.revision !== revisao) return null;
    await fsp.mkdir(arq.backups, { recursive: true, mode: 0o700 });
    if (atual.revision > 0) {
      const nome = `estado-r${String(atual.revision).padStart(6, '0')}-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
      await fsp.writeFile(path.join(arq.backups, nome), JSON.stringify(atual), { mode: 0o600 });
      const lista = (await fsp.readdir(arq.backups)).filter((n) => n.startsWith('estado-')).sort();
      for (const velho of lista.slice(0, Math.max(0, lista.length - MAX_BACKUPS))) await fsp.unlink(path.join(arq.backups, velho));
    }
    const novo = { data, revision: revisao + 1, gravadoEm: new Date().toISOString() };
    await gravarAtomico(arq.estado, novo);
    return novo.revision;
  });
}
const salvarContas = () => naFila(() => gravarAtomico(CONTAS, contas));

// Convites: o link leva um código aleatório; aqui só fica o hash dele.
const hashConvite = (token) => crypto.createHash('sha256').update(String(token)).digest('hex');
// Devolve o convite (ou o link de senha nova) se ainda vale; senão null.
function conviteValido(token) {
  const k = hashConvite(token);
  const c = Object.hasOwn(contas.convites, k) ? contas.convites[k] : null;
  if (!c || c.usadoPor || !(c.expira > Date.now())) return null;
  if (c.tipo === 'senha' && !usuario(c.login)) return null;
  return c;
}
function limparConvitesVencidos() {
  for (const [k, c] of Object.entries(contas.convites)) if (!c.usadoPor && c.expira < Date.now()) delete contas.convites[k];
}

// Limite de gravações por pessoa, para ninguém gastar os créditos de voz sem querer.
const usoVoz = new Map();
function vozLiberada(login) {
  const agora = Date.now(), u = usoVoz.get(login);
  if (!u || u.ate < agora) { usoVoz.set(login, { n: 1, ate: agora + 36e5 }); return true; }
  return ++u.n <= VOZ_POR_HORA;
}
const EXT_AUDIO = { 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'aac', 'audio/webm': 'webm', 'audio/ogg': 'ogg', 'audio/wav': 'wav', 'audio/mpeg': 'mp3' };
async function transcrever(audio, tipo) {
  const form = new FormData();
  form.append('model_id', VOZ_MODELO);
  form.append('language_code', 'por');
  form.append('tag_audio_events', 'false');
  form.append('diarize', 'false');
  form.append('timestamps_granularity', 'none');
  form.append('file', new Blob([audio], { type: tipo }), 'fala.' + (EXT_AUDIO[tipo] || 'm4a'));
  const r = await fetch(process.env.DINDIN_VOZ_URL || 'https://api.elevenlabs.io/v1/speech-to-text', {
    method: 'POST', headers: { 'xi-api-key': vozChave() }, body: form, signal: AbortSignal.timeout(30000),
  });
  if (!r.ok) throw new Error(`ElevenLabs respondeu ${r.status}: ${(await r.text()).slice(0, 300)}`);
  const j = await r.json();
  return String(j.text || '').replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
}

const objeto = (v) => v && typeof v === 'object' && !Array.isArray(v);

const servidor = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const rota = url.pathname;
  try {
    if (rota === '/robots.txt') return envia(res, 200, 'User-agent: *\nDisallow: /\n', { 'Content-Type': 'text/plain' });

    if (rota === '/entrar' && req.method === 'GET') {
      if (quem(req)) return envia(res, 302, '', { Location: '/' });
      return paginaLogin(res, 200, senhaDono() ? '' : 'A senha ainda não foi configurada na hospedagem.');
    }
    if (rota === '/entrar' && req.method === 'POST') {
      const ip = ipDe(req);
      if (!origemOk(req)) return paginaLogin(res, 403, 'Pedido recusado. Recarregue a página e tente de novo.');
      if (!senhaDono()) return paginaLogin(res, 503, 'A senha ainda não foi configurada na hospedagem.');
      if (bloqueado(ip)) return paginaLogin(res, 429, 'Muitas tentativas. Espere 15 minutos e tente de novo.');
      const corpo = new URLSearchParams(await lerCorpo(req, 4096));
      const login = (corpo.get('usuario') || '').trim().toLowerCase();
      const senha = corpo.get('senha') || '';
      const hash = login === DONO ? senhaDono() : usuario(login)?.hash;
      if (!confere(hash, senha)) { erro(ip); return paginaLogin(res, 401, 'Usuário ou senha incorretos.', login); }
      if (login !== DONO && usuario(login).bloqueado) return paginaLogin(res, 403, 'Seu acesso está pausado. Fale com quem te convidou.', login);
      tentativas.delete(ip);
      return envia(res, 303, '', { Location: '/', 'Set-Cookie': cookieSessao(req, criaSessao(login), SESSAO_DIAS * 86400) });
    }
    // Sair: só pelo botão do próprio site (POST da mesma origem); abrir /sair no navegador só volta ao início.
    if (rota === '/sair') {
      if (req.method !== 'POST' || !origemOk(req)) return envia(res, 303, '', { Location: '/' });
      return envia(res, 303, '', { Location: '/entrar', 'Set-Cookie': cookieSessao(req, '', 0) });
    }

    const conv = /^\/convite\/([A-Za-z0-9_-]{20,80})$/.exec(rota);
    if (conv && req.method === 'GET') return paginaConvite(res, 200, conv[1]);
    if (conv && req.method === 'POST') {
      const token = conv[1], ip = ipDe(req);
      if (!origemOk(req)) return paginaConvite(res, 403, token, 'Pedido recusado. Recarregue a página e tente de novo.');
      if (bloqueado(ip)) return paginaConvite(res, 429, token, 'Muitas tentativas. Espere 15 minutos e tente de novo.');
      const c = conviteValido(token);
      if (!c) { erro(ip); return paginaConvite(res, 410, token); }
      const corpo = new URLSearchParams(await lerCorpo(req, 4096));
      const senha = corpo.get('senha') || '', senha2 = corpo.get('senha2') || '';
      if (c.tipo === 'senha') {
        if (senha.length < 8) return paginaConvite(res, 400, token, 'A senha precisa ter pelo menos 8 letras ou números.');
        if (senha !== senha2) return paginaConvite(res, 400, token, 'As duas senhas não são iguais. Digite de novo.');
        const u = usuario(c.login);
        u.hash = criaHash(senha); // muda a assinatura: as sessões antigas dessa pessoa caem
        Object.assign(c, { usadoPor: c.login, usadoEm: new Date().toISOString() });
        await salvarContas();
        if (u.bloqueado) return paginaLogin(res, 403, 'Senha trocada, mas seu acesso está pausado. Fale com quem te convidou.', c.login);
        return envia(res, 303, '', { Location: '/', 'Set-Cookie': cookieSessao(req, criaSessao(c.login), SESSAO_DIAS * 86400) });
      }
      const login = (corpo.get('usuario') || '').trim().toLowerCase();
      if (!USUARIO_OK.test(login)) return paginaConvite(res, 400, token, 'O usuário precisa ter de 3 a 20 letras ou números, sem espaço e sem acento.', login);
      if (RESERVADOS.has(login) || usuario(login)) return paginaConvite(res, 409, token, 'Esse usuário já existe. Escolha outro.', login);
      if (senha.length < 8) return paginaConvite(res, 400, token, 'A senha precisa ter pelo menos 8 letras ou números.', login);
      if (senha !== senha2) return paginaConvite(res, 400, token, 'As duas senhas não são iguais. Digite de novo.', login);
      const agora = new Date().toISOString();
      contas.usuarios[login] = { hash: criaHash(senha), criadoEm: agora, bloqueado: false };
      Object.assign(contas.convites[hashConvite(token)], { usadoPor: login, usadoEm: agora });
      await salvarContas();
      return envia(res, 303, '', { Location: '/', 'Set-Cookie': cookieSessao(req, criaSessao(login), SESSAO_DIAS * 86400) });
    }

    if (rota === '/' && (req.method === 'GET' || req.method === 'HEAD')) {
      const eu = quem(req);
      if (!eu) return envia(res, 302, '', { Location: '/entrar' });
      return envia(res, 200, req.method === 'HEAD' ? '' : telaDe(eu),
        { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store' });
    }

    if (rota === '/api/state') {
      const eu = quem(req);
      if (!eu) return json(res, 401, { error: 'Unauthorized' });
      const arq = arquivosDe(eu.login);
      if (req.method === 'GET') {
        const e = await lerEstado(arq);
        return json(res, 200, { data: e.data, revision: e.revision });
      }
      if (req.method === 'PUT') {
        if (!origemOk(req)) return json(res, 403, { error: 'Invalid origin' });
        let body;
        try { body = JSON.parse(await lerCorpo(req, 2_000_000)); }
        catch (e) { return json(res, e.status || 400, { error: e.status ? 'Too large' : 'Invalid JSON' }); }
        const { data, revision } = body || {};
        if (!Number.isSafeInteger(revision) || !objeto(data) || !['lanc', 'fixas', 'clientes'].every((k) => objeto(data[k])))
          return json(res, 400, { error: 'Invalid data' });
        const nova = await gravar(arq, data, revision);
        return nova === null ? json(res, 409, { error: 'Conflict' }) : json(res, 200, { revision: nova });
      }
      return json(res, 405, { error: 'Method not allowed' });
    }

    if (rota === '/api/voz' && req.method === 'POST') {
      const eu = quem(req);
      if (!eu) return json(res, 401, { error: 'Unauthorized' });
      if (!origemOk(req)) return json(res, 403, { error: 'Invalid origin' });
      if (!vozChave()) return json(res, 503, { error: 'Voice off' });
      if (!vozLiberada(eu.login)) return json(res, 429, { error: 'Too many' });
      let audio;
      try { audio = await lerBytes(req, 5_000_000); } catch (e) { return json(res, e.status || 400, { error: 'Bad audio' }); }
      if (audio.length < 500) return json(res, 400, { error: 'Too short' });
      const tipo = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
      try { return json(res, 200, { texto: await transcrever(audio, EXT_AUDIO[tipo] ? tipo : 'audio/mp4') }); }
      catch (e) { console.error('voz:', e.message); return json(res, 502, { error: 'Transcription failed' }); }
    }

    // Só o dono: convidar pessoas e pausar ou liberar o acesso delas.
    if (rota.startsWith('/api/pessoas') || rota === '/api/convites') {
      const eu = quem(req);
      if (!eu) return json(res, 401, { error: 'Unauthorized' });
      if (!eu.dono) return json(res, 403, { error: 'Forbidden' });
      if (req.method !== 'GET' && !origemOk(req)) return json(res, 403, { error: 'Invalid origin' });

      if (rota === '/api/pessoas' && req.method === 'GET') {
        limparConvitesVencidos();
        const pessoas = Object.entries(contas.usuarios)
          .map(([login, u]) => ({ login, criadoEm: u.criadoEm, bloqueado: !!u.bloqueado }))
          .sort((a, b) => a.criadoEm.localeCompare(b.criadoEm));
        const abertos = Object.values(contas.convites).filter((c) => !c.usadoPor && c.tipo !== 'senha').length;
        return json(res, 200, { pessoas, convitesAbertos: abertos });
      }
      if (rota === '/api/convites' && req.method === 'POST') {
        limparConvitesVencidos();
        const token = crypto.randomBytes(24).toString('base64url');
        contas.convites[hashConvite(token)] = { criadoEm: new Date().toISOString(), expira: Date.now() + CONVITE_DIAS * 864e5 };
        await salvarContas();
        const link = `${local(req) ? 'http' : 'https'}://${hostDe(req)}/convite/${token}`;
        return json(res, 200, { link, dias: CONVITE_DIAS });
      }
      // Link para a pessoa criar uma senha nova (vale 3 dias, uma vez só; o anterior deixa de valer).
      const ps = /^\/api\/pessoas\/([a-z0-9_-]+)\/senha$/.exec(rota);
      if (ps && req.method === 'POST') {
        if (!usuario(ps[1])) return json(res, 404, { error: 'Not found' });
        limparConvitesVencidos();
        for (const [k, c] of Object.entries(contas.convites)) if (c.tipo === 'senha' && c.login === ps[1] && !c.usadoPor) delete contas.convites[k];
        const token = crypto.randomBytes(24).toString('base64url');
        contas.convites[hashConvite(token)] = { tipo: 'senha', login: ps[1], criadoEm: new Date().toISOString(), expira: Date.now() + SENHA_DIAS * 864e5 };
        await salvarContas();
        return json(res, 200, { link: `${local(req) ? 'http' : 'https'}://${hostDe(req)}/convite/${token}`, dias: SENHA_DIAS });
      }
      const pb = /^\/api\/pessoas\/([a-z0-9_-]+)$/.exec(rota);
      if (pb && req.method === 'PUT') {
        const u = usuario(pb[1]);
        if (!u) return json(res, 404, { error: 'Not found' });
        let body;
        try { body = JSON.parse(await lerCorpo(req, 1024)); } catch { return json(res, 400, { error: 'Invalid JSON' }); }
        if (typeof body?.bloqueado !== 'boolean') return json(res, 400, { error: 'Invalid data' });
        u.bloqueado = body.bloqueado;
        await salvarContas();
        return json(res, 200, { login: pb[1], bloqueado: u.bloqueado });
      }
      return json(res, 405, { error: 'Method not allowed' });
    }

    return envia(res, 404, 'Não encontrado', { 'Content-Type': 'text/plain; charset=utf-8' });
  } catch (e) {
    console.error(e);
    return envia(res, e.status || 500, 'Erro no servidor', { 'Content-Type': 'text/plain; charset=utf-8' });
  }
});

servidor.listen(PORTA, () => {
  console.log(`DinDin rodando na porta ${PORTA}. Dados em ${DADOS}. Usuário do dono: ${DONO}. Voz: ${vozChave() ? 'ligada' : 'desligada (falta ELEVENLABS_API_KEY)'}.${senhaDono() ? '' : ' ATENÇÃO: DINDIN_SENHA_HASH não configurada.'}`);
});
