// DinDin Pessoal: servidor para a Hostinger (Node.js, sem dependências externas).
//
// - Login com senha única. O hash da senha fica na variável de ambiente DINDIN_SENHA_HASH
//   (gerada com `node criar-senha.mjs`); a senha em si nunca fica guardada.
// - Os dados ficam num arquivo JSON FORA da pasta do site (DINDIN_DADOS, padrão ~/dindin-dados),
//   então uma nova publicação não apaga nada. Antes de cada gravação a versão anterior vai
//   para dindin-dados/backups (guarda as últimas 200).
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
const MAX_BACKUPS = 200;
const SESSAO_DIAS = 90;
const NOINDEX = 'noindex, nofollow, noarchive';
const VAZIO = { lanc: {}, fixas: {}, cats: null, clientes: {} };

const TELA = fs.readFileSync(path.join(AQUI, 'tela.html'), 'utf8');
const LOGIN = fs.readFileSync(path.join(AQUI, 'login.html'), 'utf8');

fs.mkdirSync(BACKUPS, { recursive: true, mode: 0o700 });

// Segredo das sessões: criado uma vez e guardado junto dos dados.
const SEGREDO_ARQ = path.join(DADOS, 'segredo-sessao');
let SEGREDO;
try { SEGREDO = fs.readFileSync(SEGREDO_ARQ); }
catch { SEGREDO = crypto.randomBytes(32); fs.writeFileSync(SEGREDO_ARQ, SEGREDO, { mode: 0o600 }); }

const senhaHash = () => (process.env.DINDIN_SENHA_HASH || '').trim();

function confereSenha(senha) {
  const [alg, saltHex, chaveHex] = senhaHash().split(':');
  if (alg !== 'scrypt' || !saltHex || !chaveHex) return false;
  const esperado = Buffer.from(chaveHex, 'hex');
  const obtido = crypto.scryptSync(String(senha), Buffer.from(saltHex, 'hex'), esperado.length);
  return crypto.timingSafeEqual(esperado, obtido);
}

// Sessão: "validade.assinatura". Trocar a senha invalida todas as sessões.
const assina = (validade) =>
  crypto.createHmac('sha256', SEGREDO).update(validade + '|' + senhaHash()).digest('base64url');
function criaSessao() {
  const validade = String(Date.now() + SESSAO_DIAS * 864e5);
  return validade + '.' + assina(validade);
}
function sessaoValida(req) {
  const m = /(?:^|;\s*)dindin_sessao=([^;]+)/.exec(req.headers.cookie || '');
  if (!m || !senhaHash()) return false;
  const [validade, sig] = m[1].split('.');
  if (!validade || !sig || Number(validade) < Date.now()) return false;
  const a = Buffer.from(sig), b = Buffer.from(assina(validade));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

const hostDe = (req) => String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
const local = (req) => /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(hostDe(req));
function origemOk(req) {
  const o = req.headers.origin;
  if (!o) return false;
  try { return new URL(o).host === hostDe(req); } catch { return false; }
}
const ipDe = (req) => String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();

// Limite de tentativas de login: 5 erros por IP a cada 15 minutos.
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

function envia(res, status, corpo, cab = {}) {
  res.writeHead(status, { 'X-Robots-Tag': NOINDEX, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', ...cab });
  res.end(corpo);
}
const json = (res, status, obj) =>
  envia(res, status, JSON.stringify(obj), { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store' });
const paginaLogin = (res, status, aviso) =>
  envia(res, status, LOGIN.replace('<!--AVISO-->', aviso ? `<p class="aviso" role="alert">${aviso}</p>` : ''),
    { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });

function lerCorpo(req, limite) {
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
    req.on('end', () => (tam > limite ? falha(grande()) : ok(Buffer.concat(partes).toString('utf8'))));
    req.on('error', falha);
  });
}

async function lerEstado() {
  try { return JSON.parse(await fsp.readFile(ESTADO, 'utf8')); }
  catch (e) { if (e.code === 'ENOENT') return { data: VAZIO, revision: 0 }; throw e; }
}

// Gravações em fila: uma de cada vez.
let fila = Promise.resolve();
function gravar(data, revisao) {
  const job = fila.then(async () => {
    const atual = await lerEstado();
    if (atual.revision !== revisao) return null;
    if (atual.revision > 0) {
      const nome = `estado-r${String(atual.revision).padStart(6, '0')}-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
      await fsp.writeFile(path.join(BACKUPS, nome), JSON.stringify(atual), { mode: 0o600 });
      const lista = (await fsp.readdir(BACKUPS)).filter((n) => n.startsWith('estado-')).sort();
      for (const velho of lista.slice(0, Math.max(0, lista.length - MAX_BACKUPS))) await fsp.unlink(path.join(BACKUPS, velho));
    }
    const novo = { data, revision: revisao + 1, gravadoEm: new Date().toISOString() };
    const tmp = ESTADO + '.tmp';
    await fsp.writeFile(tmp, JSON.stringify(novo), { mode: 0o600 });
    await fsp.rename(tmp, ESTADO);
    return novo.revision;
  });
  fila = job.catch(() => {});
  return job;
}

const objeto = (v) => v && typeof v === 'object' && !Array.isArray(v);

const servidor = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const rota = url.pathname;
  try {
    if (rota === '/robots.txt') return envia(res, 200, 'User-agent: *\nDisallow: /\n', { 'Content-Type': 'text/plain' });

    if (rota === '/entrar' && req.method === 'GET') {
      if (sessaoValida(req)) return envia(res, 302, '', { Location: '/' });
      return paginaLogin(res, 200, senhaHash() ? '' : 'A senha ainda não foi configurada na hospedagem.');
    }
    if (rota === '/entrar' && req.method === 'POST') {
      const ip = ipDe(req);
      if (!origemOk(req)) return paginaLogin(res, 403, 'Pedido recusado. Recarregue a página e tente de novo.');
      if (!senhaHash()) return paginaLogin(res, 503, 'A senha ainda não foi configurada na hospedagem.');
      if (bloqueado(ip)) return paginaLogin(res, 429, 'Muitas tentativas. Espere 15 minutos e tente de novo.');
      const corpo = new URLSearchParams(await lerCorpo(req, 4096));
      if (!confereSenha(corpo.get('senha') || '')) { erro(ip); return paginaLogin(res, 401, 'Senha incorreta.'); }
      tentativas.delete(ip);
      const cookie = `dindin_sessao=${criaSessao()}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSAO_DIAS * 86400}${local(req) ? '' : '; Secure'}`;
      return envia(res, 303, '', { Location: '/', 'Set-Cookie': cookie });
    }
    if (rota === '/sair') {
      return envia(res, 303, '', { Location: '/entrar', 'Set-Cookie': `dindin_sessao=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${local(req) ? '' : '; Secure'}` });
    }

    if (rota === '/' && (req.method === 'GET' || req.method === 'HEAD')) {
      if (!sessaoValida(req)) return envia(res, 302, '', { Location: '/entrar' });
      return envia(res, 200, req.method === 'HEAD' ? '' : TELA, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store' });
    }

    if (rota === '/api/state') {
      if (!sessaoValida(req)) return json(res, 401, { error: 'Unauthorized' });
      if (req.method === 'GET') {
        const e = await lerEstado();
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
        const nova = await gravar(data, revision);
        return nova === null ? json(res, 409, { error: 'Conflict' }) : json(res, 200, { revision: nova });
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
  console.log(`DinDin rodando na porta ${PORTA}. Dados em ${DADOS}.${senhaHash() ? '' : ' ATENÇÃO: DINDIN_SENHA_HASH não configurada.'}`);
});
