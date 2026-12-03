// Owner-requested fixed expenses, valid only for October–December 2026.
export const IMPORT_ID='fixed-expenses-2026-q4-20261014';
export const FIXED_EXPENSES=[
 [5,'PSI BEATRIZ',100000],[5,'TCM',11000],[8,'NASSAU',55000],
 [10,'ANGELA',86500],[10,'UNIMED',160000],[10,'CONDOMINIO',40000],
 [10,'SOLFACIL',44000],[10,'COSERN',20000],[10,'WILL CIMSAL',100000],
 [10,'DEBORA CIMSAL',100000],[15,'JANAINA',60000],[18,'ALLU CELULAR',20000],
 [18,'ALLU NOTEBOOK',25000],[15,'MATER CRISTI',140000],
 [25,'ADELGIMAR',95000],[25,'IMPOSTO NOTAS',40000],[28,'CLARO',15000],
 [10,'SONALY',30000]
] as const;
type Fixed={tipo:string;descricao:string;valor:number;dia:number;inicio:string;fim:string;categoria:string;obs:string;excecoes:Record<string,unknown>;criadoEm:number};
export function appendExpenses(data:{fixas:Record<string,Fixed>;[key:string]:unknown},timestamp:number){
 const fixas={...data.fixas};
 for(const [index,[dia,descricao,valor]] of FIXED_EXPENSES.entries()){
  const id=`${IMPORT_ID}-${index+1}`;
  if(fixas[id])continue;
  fixas[id]={tipo:'despesa',descricao,valor,dia,inicio:'2026-10',fim:'2026-12',categoria:'outros_d',obs:'',excecoes:{},criadoEm:timestamp};
 }
 return {...data,fixas};
}
