export const CARLOS_IMPORT_ID='emprestimo-carlos-15x480-20261210';
export function appendCarlosLoan<T extends {lanc:Record<string,unknown>}>(data:T,timestamp:number){
 const lanc={...data.lanc};
 for(let parcela=1;parcela<=15;parcela++){
  const id=`${CARLOS_IMPORT_ID}-${parcela}`;
  if(lanc[id])continue;
  const month=2026*12+11+parcela-1;
  const date=`${Math.floor(month/12)}-${String(month%12+1).padStart(2,'0')}-10`;
  lanc[id]={tipo:'despesa',descricao:'EMPRESTIMO CARLOS',valor:48000,
   categoria:'emprestimos',obs:'',data:date,status:false,
   grupo:CARLOS_IMPORT_ID,parcela,total:15,criadoEm:timestamp};
 }
 return {...data,lanc};
}
