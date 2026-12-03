export const GRADUATION_IMPORT_ID='formatura-debora-202611-202705-day20-240';
export function appendGraduationExpense<T extends {fixas:Record<string,unknown>}>(data:T,timestamp:number){
 const id=GRADUATION_IMPORT_ID;
 if(data.fixas[id])return data;
 return {...data,fixas:{...data.fixas,[id]:{
  tipo:'despesa',descricao:'FORMATURA DEBORA',valor:24000,dia:20,
  inicio:'2026-11',fim:'2027-05',categoria:'outros_d',obs:'',excecoes:{},criadoEm:timestamp
 }}};
}
