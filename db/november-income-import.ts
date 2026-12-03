export const NOVEMBER_INCOME_IMPORT_ID='income-20261116-seven-received-v1';
type RecordData=Record<string,any>;
export function appendNovemberIncome<T extends {lanc:RecordData,fixas:RecordData}>(data:T,timestamp:number){
 const lanc={...data.lanc},fixas={...data.fixas};
 const entries=[
  {name:'FROTA',value:350000,day:12,fixed:true},
  {name:'NILDA ADV',value:150000,day:16,fixed:true},
  {name:'CLINICA DA DOR',value:160000,day:16,fixed:true},
  {name:'LOGOS CIMSAL',value:400000},
  {name:'CARLOS PC',value:50000},
  {name:'ESPOSA ROBERTO',value:200000},
  {name:'COMISSÃO CIMAR',value:63500}
 ];
 const norm=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toUpperCase();
 for(const [i,e] of entries.entries()){
  const id=`${NOVEMBER_INCOME_IMPORT_ID}-${i+1}`;
  const existing=Object.entries(fixas).find(([,r])=>r.tipo==='receita'&&norm(r.descricao||'')===norm(e.name)&&r.valor===e.value&&r.inicio<='2026-11'&&(!r.fim||r.fim>='2026-11'));
  if(existing){const [key,r]=existing;fixas[key]={...r,excecoes:{...r.excecoes,'2026-11':{...r.excecoes?.['2026-11'],data:'2026-11-16',status:true,valorBaixado:e.value}}};continue;}
  const match=Object.entries(lanc).find(([,r])=>r.tipo==='receita'&&norm(r.descricao||'')===norm(e.name)&&r.valor===e.value&&r.data==='2026-11-16');
  if(e.fixed){
   if(!fixas[id])fixas[id]={tipo:'receita',descricao:e.name,valor:e.value,dia:e.day,inicio:'2026-11',categoria:'clientes',obs:'',excecoes:{'2026-11':{data:'2026-11-16',status:true,valorBaixado:e.value}},criadoEm:timestamp};
   if(match)fixas[id]={...fixas[id],excecoes:{...fixas[id].excecoes,'2026-11':{excluido:true}}};
  }else if(!match&&!lanc[id])lanc[id]={tipo:'receita',descricao:e.name,valor:e.value,categoria:'clientes',obs:'',data:'2026-11-16',status:true,valorBaixado:e.value,criadoEm:timestamp};
 }
 return {...data,lanc,fixas};
}
