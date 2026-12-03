import { screen } from './screen';
import { getChatGPTUser } from './chatgpt-auth';
export const dynamic='force-dynamic';
export async function GET(){
 const u=await getChatGPTUser();
 if(!u)return new Response(null,{status:302,headers:{Location:'/signin-with-chatgpt?return_to=%2F'}});
 if(u.email.toLowerCase()!=='wesleyalessandro@gmail.com')return new Response('Acesso restrito.',{status:403});
 return new Response(screen,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store'}});
}
