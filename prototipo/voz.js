/* ---------- lançar por voz ----------
   Ouve a frase (reconhecimento de fala do próprio navegador, em pt-BR), entende tipo, valor,
   nome, data e categoria, e ABRE O FORMULÁRIO PREENCHIDO. Nada é salvo sem tocar em Salvar. */
const SRec=window.SpeechRecognition||window.webkitSpeechRecognition;
/* Quando o site tem o serviço de voz ligado (DINDIN_VOZ_SERVIDOR), o botão GRAVA o áudio e o
   servidor transforma em texto, em qualquer aparelho: o reconhecimento do próprio navegador falha
   em muitos celulares (iPhone pelo ícone, vários Android) sem avisar. Sem o serviço, usa o do
   navegador; e, se nada der, o microfone do próprio teclado. */
const V_IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const V_IOS_APP=window.navigator.standalone===true;
const V_TECLADO='Use o microfone do teclado';
let vRec=null, vListening=false, vFalhou=false, vErro='', vInicio=0;
const vPodeGravar=()=>window.DINDIN_VOZ_SERVIDOR===true&&!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)&&typeof MediaRecorder!=='undefined';
const vUsaGravacao=()=>vPodeGravar();
const vTemVoz=()=>vUsaGravacao()||(!!SRec&&!V_IOS_APP&&!vFalhou);
/* Avisa o servidor quando a voz falha neste aparelho (só o motivo e o tipo de aparelho, sem o áudio
   e sem dizer quem é), para dar para descobrir o que está acontecendo. */
function vRelato(motivo){
  try{ fetch('/api/voz/falha',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},
    body:JSON.stringify({motivo:String(motivo).slice(0,60),app:V_IOS_APP||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)})}).catch(()=>{}); }catch(_){}
}
function vModoTeclado(msg){ vFalhou=true; $('v-box').classList.add('teclado'); $('v-status').textContent=msg||V_TECLADO; }
function openVoice(){
  closeSheets();
  $('v-text').value='';
  const box=$('v-box'); box.classList.remove('teclado','pensando'); box.style.removeProperty('--nivel');
  $('scrim').hidden=false; $('voicesheet').hidden=false;
  if(vTemVoz()){ $('v-status').textContent='Toque para falar'; startVoice(); }
  else { vRelato(window.DINDIN_VOZ_SERVIDOR!==true?'servico-desligado':!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)?'sem-acesso-microfone':typeof MediaRecorder==='undefined'?'sem-gravador':'sem-voz'); vModoTeclado(); }
}
function startVoice(){
  if(vListening) return;
  if(vUsaGravacao()) return gravarVoz();
  if(!vTemVoz()){ vModoTeclado(); return; }
  try{ vRec=new SRec(); }catch(_){ vModoTeclado(); return; }
  vRec.lang='pt-BR'; vRec.interimResults=true; vRec.continuous=false; vRec.maxAlternatives=1;
  vErro='';
  vRec.onresult=e=>{ let t=''; for(const r of e.results) t+=r[0].transcript; $('v-text').value=t; };
  vRec.onerror=e=>{
    vErro=e.error||'erro';
    if(vErro==='aborted') return;
    if(vErro==='not-allowed') $('v-status').textContent='Libere o microfone e toque de novo';
    else if(vErro==='no-speech') $('v-status').textContent='Não ouvi. Toque e fale de novo';
    else if(vPodeGravar()){ vFalhou=true; $('v-status').textContent='Toque para falar'; }
    else vModoTeclado();
  };
  vRec.onend=()=>{
    vListening=false; $('v-box').classList.remove('listening');
    if($('voicesheet').hidden) return;
    if($('v-text').value.trim()){ useVoice(); return; }
    /* Terminou na hora, sem ouvir nada e sem dizer o motivo: este navegador não está ouvindo. */
    if(!vErro&&Date.now()-vInicio<1500){
      if(vPodeGravar()){ vFalhou=true; $('v-status').textContent='Toque para falar'; }
      else vModoTeclado();
    }
    else if(!vErro) $('v-status').textContent='Não ouvi. Toque e fale de novo';
  };
  vListening=true; vInicio=Date.now(); $('v-box').classList.add('listening'); $('v-status').textContent='Ouvindo…';
  try{ vRec.start(); }catch(_){ vListening=false; $('v-box').classList.remove('listening'); vModoTeclado(); }
}
/* Grava a fala e manda para o servidor transformar em texto. Para sozinho quando a pessoa fica
   em silêncio, ou quando toca no microfone de novo (máximo de 20 segundos). */
async function gravarVoz(){
  vListening=true; vRec=null; $('v-box').classList.add('listening'); $('v-status').textContent='Ouvindo…';
  let ctx=null; try{ const AC=window.AudioContext||window.webkitAudioContext; if(AC) ctx=new AC(); }catch(_){}
  const fecharCtx=()=>{ if(ctx){ try{ ctx.close(); }catch(_){} ctx=null; } };
  const parado=()=>{ vListening=false; $('v-box').classList.remove('listening'); $('v-box').style.removeProperty('--nivel'); };
  let stream;
  try{ stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}}); }
  catch(e){
    parado(); fecharCtx();
    vRelato('microfone:'+(e&&e.name||'erro'));
    if(e&&e.name==='NotAllowedError') $('v-status').textContent='Libere o microfone para o navegador e toque de novo';
    else vModoTeclado('Não consegui usar o microfone. Use o do teclado');
    return;
  }
  const soltar=()=>{ stream.getTracks().forEach(t=>t.stop()); fecharCtx(); };
  if($('voicesheet').hidden||!vListening){ soltar(); parado(); return; }
  const tipo=['audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg;codecs=opus']
    .find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';
  let rec;
  try{ rec=tipo?new MediaRecorder(stream,{mimeType:tipo}):new MediaRecorder(stream); }
  catch(e){ vRelato('gravador:'+(e&&e.name||'erro')+':'+tipo); soltar(); parado(); vModoTeclado(); return; }
  const partes=[]; let cancelado=false, timer=null, vad=null;
  const terminar=()=>{ clearTimeout(timer); clearInterval(vad); if(rec.state!=='inactive') try{ rec.stop(); }catch(_){} };
  vRec={ stop:terminar, abort:()=>{ cancelado=true; terminar(); } };
  rec.ondataavailable=e=>{ if(e.data&&e.data.size) partes.push(e.data); };
  rec.onstop=async()=>{
    soltar(); parado();
    if(cancelado||$('voicesheet').hidden) return;
    const blob=new Blob(partes,{type:(rec.mimeType||tipo||'audio/mp4').split(';')[0]});
    if(blob.size<1200){ vRelato('audio-vazio:'+blob.size+':'+blob.type); $('v-status').textContent='Não ouvi. Toque e fale de novo'; return; }
    $('v-status').textContent='Entendendo…'; $('v-box').classList.add('pensando');
    try{
      const r=await fetch('/api/voz',{method:'POST',headers:{'Content-Type':blob.type||'application/octet-stream'},body:blob});
      const j=await r.json().catch(()=>({}));
      $('v-box').classList.remove('pensando');
      if($('voicesheet').hidden) return;
      if(r.status===429){ $('v-status').textContent='Muitas gravações seguidas. Espere um pouco'; return; }
      if(!r.ok){ vRelato('servidor:'+r.status+':'+blob.type); throw new Error(String(r.status)); }
      const txt=String(j.texto||'').trim();
      if(!txt){ $('v-status').textContent='Não entendi. Toque e fale de novo'; return; }
      $('v-text').value=txt; useVoice();
    }catch(e){ if(!/^\d+$/.test(String(e&&e.message))) vRelato('rede'); $('v-box').classList.remove('pensando'); if(!$('voicesheet').hidden) $('v-status').textContent='Não entendi. Toque e fale de novo'; }
  };
  try{ rec.start(); }catch(e){ vRelato('iniciar:'+(e&&e.name||'erro')); soltar(); parado(); vModoTeclado(); return; }
  $('v-status').textContent='Ouvindo…';
  timer=setTimeout(terminar,20000);
  /* Silêncio depois da fala: termina sozinho. Sem nenhuma fala em 8 segundos: termina também. */
  if(ctx){ try{
    if(ctx.state==='suspended') ctx.resume();
    const an=ctx.createAnalyser(); an.fftSize=1024; ctx.createMediaStreamSource(stream).connect(an);
    const buf=new Float32Array(an.fftSize); const ini=Date.now(); let falou=false, ultima=ini;
    vad=setInterval(()=>{
      an.getFloatTimeDomainData(buf); let s=0; for(let i=0;i<buf.length;i++) s+=buf[i]*buf[i];
      const rms=Math.sqrt(s/buf.length); $('v-box').style.setProperty('--nivel',Math.min(1,rms*12).toFixed(2));
      if(rms>0.02){ falou=true; ultima=Date.now(); }
      if((falou&&Date.now()-ultima>1600)||(!falou&&Date.now()-ini>8000)) terminar();
    },100);
  }catch(_){} }
}
function stopVoice(){
  if(vRec&&vListening){ try{ vRec.abort(); }catch(_){} }
  vListening=false; const b=$('v-box'); if(b) b.classList.remove('listening');
}

/* Nomes que já existem nos lançamentos e clientes: servem para acertar a grafia e a categoria. */
function knownNames(){
  const out=new Map();
  const put=(nome,tipo,categoria,quando)=>{
    const clean=String(nome||'').replace(/\s*\(\d+\/\d+\)\s*$/,'').trim(); const k=keyN(clean);
    if(k.length<3) return;
    const prev=out.get(k); if(!prev||(quando||0)>=(prev.quando||0)) out.set(k,{nome:clean,tipo,categoria,quando:quando||0});
  };
  for(const [,c] of mem.clientes) put(c.nome,'receita',null,0);
  for(const [,f] of mem.fixas) put(f.descricao,f.tipo,f.categoria,f.criadoEm);
  for(const [,d] of mem.lanc) put(d.descricao,d.tipo,d.categoria,d.criadoEm);
  return out;
}
const V_IN=['recebi','recebido','recebida','receber','recebe','entrou','ganhei','vendi','pagou','pagaram','caiu','faturei','depositou','depositaram','receita','entrada'];
const V_OUT=['paguei','pagar','pago','paga','gastei','gastar','comprei','comprar','saiu','transferi','despesa','saida','debitou'];
const V_PAST=['recebi','entrou','ganhei','vendi','pagou','pagaram','caiu','faturei','depositou','depositaram','paguei','gastei','comprei','saiu','transferi','debitou'];
const V_FUT=['vou','vai','vamos','devo','falta','pendente','vence','vencimento'];
const V_DROP=new Set([...V_IN,...V_OUT,...V_FUT,'tenho','que','ja','lancar','lanca','lanca','adiciona','adicionar','coloca','colocar','anota','anotar','registra','registrar','reais','real','centavos','centavo','conto','contos','pila','mil','r$','hoje','ontem','anteontem']);
const V_EDGE=new Set(['o','a','os','as','um','uma','de','do','da','dos','das','no','na','nos','nas','pro','pra','para','por','com','em','ao','e','me','eu','referente','valor','que']);
const V_CAT={
  despesa:[['alimentacao',/\b(mercado|supermercado|restaurante|ifood|lanche|almoco|janta|jantar|padaria|comida|feira|acougue)\b/],
    ['transporte',/\b(uber|99|gasolina|combustivel|onibus|estacionamento|pedagio|carro|moto|oficina)\b/],
    ['moradia',/\b(aluguel|luz|energia|agua|condominio|internet|gas)\b/],
    ['saude',/\b(farmacia|remedio|medico|consulta|dentista|exame|plano de saude)\b/],
    ['educacao',/\b(curso|faculdade|escola|livro|formatura|mensalidade)\b/],
    ['lazer',/\b(cinema|bar|viagem|show|passeio|festa)\b/],
    ['impostos',/\b(imposto|das|inss|iptu|ipva|irpf|darf)\b/],
    ['emprestimos',/\b(emprestimo|emprestei)\b/],
    ['cartao',/\b(cartao|fatura)\b/],
    ['assinaturas',/\b(netflix|spotify|assinatura|chatgpt|claude|adobe|canva|icloud|youtube)\b/],
    ['servicos',/\b(servico|manutencao|conserto)\b/]],
  receita:[['salario',/\bsalario\b/],['rendimentos',/\b(rendimento|rendeu|juros|dividendo)\b/],['freela',/\b(freela|job)\b/]]
};
function valorDe(t){
  t=t.replace(/\b(\d+(?:[.,]\d+)?)\s+mil\b/g,'$1 MIL').replace(/\bmil\b/g,'1 MIL');
  const m=t.match(/(?:r\$\s*)?(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)(\s*MIL\b(?:\s*e\s*(\d{1,3})\b)?)?(?:\s*(?:reais|real|contos?|pila))?(?:\s*e\s*(\d{1,2})\s*centavos?)?/);
  if(!m) return 0;
  let n=m[1];
  if(n.includes(',')) n=n.replace(/\./g,'').replace(',','.'); else if(/^\d{1,3}(\.\d{3})+$/.test(n)) n=n.replace(/\./g,'');
  let v=parseFloat(n); if(isNaN(v)) return 0;
  if(m[2]) v=v*1000+(m[3]?+m[3]:0);
  let c=Math.round(v*100); if(m[4]) c+=+m[4];
  return c;
}
function parseFala(raw){
  const t=' '+fold(raw).replace(/[“”"!?;:]/g,' ').replace(/\s+/g,' ').trim()+' ';
  const words=t.trim().split(' ');
  const hasW=list=>words.some(w=>list.includes(w.replace(/[.,]+$/,'')));
  const firstIdx=list=>{const i=words.findIndex(w=>list.includes(w.replace(/[.,]+$/,'')));return i<0?Infinity:i;};
  /* data */
  let data=null; const d0=new Date(now);
  if(/\banteontem\b/.test(t)){d0.setDate(d0.getDate()-2);data=ymd(d0.getFullYear(),d0.getMonth(),d0.getDate());}
  else if(/\bontem\b/.test(t)){d0.setDate(d0.getDate()-1);data=ymd(d0.getFullYear(),d0.getMonth(),d0.getDate());}
  else if(/\bhoje\b/.test(t)) data=HOJE;
  let tv=t; const md=t.match(/\bdia (\d{1,2})\b/)||t.match(/\b(\d{1,2})\/(\d{1,2})\b/);
  if(md){ const dia=+md[1], mes=md[2]?+md[2]-1:now.getMonth(); if(dia>=1&&dia<=31&&mes>=0&&mes<12){ data=ymd(now.getFullYear(),mes,Math.min(dia,dim(now.getFullYear(),mes))); tv=t.replace(md[0],' '); } }
  /* valor */
  const valor=valorDe(tv);
  /* nome: tira verbos, números, datas e palavras de ligação das pontas, mantendo a grafia falada */
  const toks=String(raw).replace(/[“”"!?;:]/g,' ').split(/\s+/).filter(Boolean);
  let keep=[]; let skipNext=false;
  for(let i=0;i<toks.length;i++){
    const f=fold(toks[i]).replace(/[.,]+$/,'');
    if(skipNext){skipNext=false;continue;}
    if(f==='dia'&&/^\d{1,2}$/.test(fold(toks[i+1]||''))){skipNext=true;continue;}
    if(/^(r\$)?[\d.,/]+$/.test(f)||V_DROP.has(f)) continue;
    keep.push(toks[i].replace(/[.,]+$/,''));
  }
  while(keep.length>1&&V_EDGE.has(fold(keep[0]))) keep.shift();
  while(keep.length>1&&V_EDGE.has(fold(keep[keep.length-1]))) keep.pop();
  if(keep.length===1&&['o','a','e','me','eu','que'].includes(fold(keep[0]))) keep=[];
  let desc=keep.join(' ');
  /* nome conhecido? usa a grafia e a categoria de antes */
  const names=knownNames(); let hit=null;
  for(const [k,info] of names){ if((t.includes(' '+k+' ')||keyN(desc)===k)&&(!hit||k.length>hit.k.length)) hit={k,...info}; }
  if(hit) desc=hit.nome; else if(desc) desc=desc[0].toUpperCase()+desc.slice(1);
  /* tipo */
  const iIn=firstIdx(V_IN), iOut=firstIdx(V_OUT);
  const tipo=iIn<iOut?'receita':iOut<iIn?'despesa':(hit&&hit.tipo)||'despesa';
  /* já pago? */
  const pago=!hasW(V_FUT)&&!/\ba (receber|pagar)\b/.test(t)&&hasW(V_PAST);
  /* categoria */
  let cat=null; const lista=cats()[tipo]||[];
  if(hit&&hit.tipo===tipo&&hit.categoria) cat=hit.categoria;
  if(!cat) for(const c of lista){ const n=fold(c.nome); if(n.length>2&&t.includes(' '+n+' ')){cat=c.id;break;} }
  if(!cat) for(const [id,rx] of (V_CAT[tipo]||[])) if(rx.test(t)&&lista.some(c=>c.id===id)){cat=id;break;}
  if(!cat){ const pad=tipo==='receita'?'extra':'outros_d'; if(lista.some(c=>c.id===pad)) cat=pad; }
  return {tipo,valor,pago,data,desc,cat};
}
function useVoice(){
  const txt=$('v-text').value.trim();
  if(!txt){ $('v-status').textContent='Fale ou escreva o lançamento.'; return; }
  const p=parseFala(txt);
  stopVoice(); $('voicesheet').hidden=true;
  openSheet(null); setFTipo(p.tipo);
  if(p.cat){ F.cat=p.cat; renderFCats(); }
  setValor(p.valor||0); if(p.pago&&p.valor) setBaixado(p.valor);
  if(p.data) $('f-data').value=p.data;
  repHint();
  $('f-desc').value=p.desc||'';
  $('f-voice-txt').innerHTML=`Você disse: “${esc(txt)}”. Confira e toque em <b>Salvar</b>.`+(p.valor?'':' Não entendi o valor: digite acima.');
  $('f-voice').hidden=false;
  if(p.valor) setTimeout(()=>{ if(document.activeElement) document.activeElement.blur(); },90);
}
