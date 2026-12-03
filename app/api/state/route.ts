import {NOVEMBER_INCOME_IMPORT_ID,appendNovemberIncome} from '../../../db/november-income-import';
import {env} from 'cloudflare:workers';
import {getChatGPTUser} from '../../chatgpt-auth';
import seed from '../../../db/seed.json';
import {IMPORT_ID,appendExpenses} from '../../../db/fixed-expenses-import';
import {GRADUATION_IMPORT_ID,appendGraduationExpense} from '../../../db/graduation-expense-import';
import {CARLOS_IMPORT_ID,appendCarlosLoan} from '../../../db/carlos-loan-import';
export const dynamic='force-dynamic';
async function identity(){const u=await getChatGPTUser();return u?.email.toLowerCase()==='wesleyalessandro@gmail.com'?u:null;}
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
export async function GET(){
 const u=await identity();if(!u)return reply({error:'Unauthorized'},401);
 await env.DB.prepare('INSERT OR IGNORE INTO ledger (user_id,data,revision) VALUES (?,?,0)').bind(u.userId,JSON.stringify(seed)).run();
 for(let attempt=0;attempt<3;attempt++){
  const row=await env.DB.prepare('SELECT data,revision,applied_imports FROM ledger WHERE user_id=?').bind(u.userId).first<{data:string,revision:number,applied_imports:string}>();
  if(!row)return reply({error:'Unavailable'},503);
  const imports=JSON.parse(row.applied_imports) as string[];
  const pending=[IMPORT_ID,GRADUATION_IMPORT_ID,CARLOS_IMPORT_ID,NOVEMBER_INCOME_IMPORT_ID].filter(id=>!imports.includes(id));
  if(!pending.length)return reply({data:JSON.parse(row.data),revision:row.revision});
  let data=JSON.parse(row.data);
  if(pending.includes(IMPORT_ID))data=appendExpenses(data,Date.now());
  if(pending.includes(GRADUATION_IMPORT_ID))data=appendGraduationExpense(data,Date.now());
  if(pending.includes(CARLOS_IMPORT_ID))data=appendCarlosLoan(data,Date.now());
  if(pending.includes(NOVEMBER_INCOME_IMPORT_ID))data=appendNovemberIncome(data,Date.now());
  const results=await env.DB.batch([
   env.DB.prepare('INSERT INTO backups (user_id,data,revision,created_at) SELECT user_id,data,revision,? FROM ledger WHERE user_id=? AND revision=?').bind(new Date().toISOString(),u.userId,row.revision),
   env.DB.prepare('UPDATE ledger SET data=?,revision=revision+1,applied_imports=? WHERE user_id=? AND revision=?').bind(JSON.stringify(data),JSON.stringify([...imports,...pending]),u.userId,row.revision)
  ]);
  if(results[1].meta.changes===1)return reply({data,revision:row.revision+1});
 }
 return reply({error:'Conflict, retry'},409);
}
export async function PUT(req:Request){
 const u=await identity();if(!u)return reply({error:'Unauthorized'},401);
 if(req.headers.get('origin')!==new URL(req.url).origin)return reply({error:'Invalid origin'},403);
 const raw=await req.text();if(raw.length>2000000)return reply({error:'Too large'},413);
 let body;try{body=JSON.parse(raw)}catch{return reply({error:'Invalid JSON'},400)}
 const {data,revision}=body||{};
 if(!Number.isSafeInteger(revision)||!data||!['lanc','fixas','clientes'].every(k=>data[k]&&typeof data[k]==='object'&&!Array.isArray(data[k])))return reply({error:'Invalid data'},400);
 const results=await env.DB.batch([
 env.DB.prepare('INSERT INTO backups (user_id,data,revision,created_at) SELECT user_id,data,revision,? FROM ledger WHERE user_id=? AND revision=?').bind(new Date().toISOString(),u.userId,revision),
 env.DB.prepare('UPDATE ledger SET data=?,revision=revision+1 WHERE user_id=? AND revision=?').bind(JSON.stringify(data),u.userId,revision)
 ]);
 return results[1].meta.changes===1?reply({revision:revision+1}):reply({error:'Conflict'},409);
}
