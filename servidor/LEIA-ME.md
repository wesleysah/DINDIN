# DinDin Pessoal: servidor para a Hostinger

Servidor Node.js (uma dependência só: `nodemailer`, para mandar e-mail). Ele serve a tela do DinDin, pede uma senha e guarda os dados num arquivo JSON fora da pasta do site.

## Arquivos

- `server.mjs`: o servidor (login, `/api/state`, backups, noindex).
- `tela.html`: a tela do app, gerada por `prototipo/gerar_screen.py`. Não edite à mão, rode o gerador.
- `login.html`: a página de entrar (e-mail e senha; o dono entra com o usuário).
- `convite.html`: a página onde a pessoa convidada cadastra e-mail e senha.
- `recuperar.html`: "Esqueci minha senha" (pede o código por e-mail e cria a senha nova).
- `conta.js`: a janela "Minha conta" (botão Sair para todos; o dono gera convites; o convidado troca o e-mail).
- `criar-senha.mjs`: gera o valor da variável `DINDIN_SENHA_HASH`.

## Convites

O dono toca em "Minha conta" (o bonequinho no topo), gera um link e manda para a pessoa. O link vale 7 dias e serve para uma pessoa só. Quem abre cadastra o próprio e-mail e uma senha e ganha um DinDin vazio, só dele. Ninguém vê os dados de outra pessoa, e o dono não vê quem entrou nem nada das contas.

## Esqueci minha senha

Na página de entrar tem "Esqueci minha senha". A pessoa digita o e-mail e recebe um código de 6 números, que vale 15 minutos e aceita 5 tentativas. Com o código ela cria a senha nova e já entra; as sessões antigas dela caem. Limites: 3 e-mails por conta e 6 pedidos por aparelho a cada hora. A página responde igual quando o e-mail não tem cadastro, para ninguém descobrir quem usa o app. Precisa das variáveis `SMTP_*`.

## Variáveis de ambiente

| Nome | Para quê |
| --- | --- |
| `DINDIN_SENHA_HASH` | Obrigatória. Senha do dono: saída de `node criar-senha.mjs` (a parte depois do `=`). |
| `DINDIN_DONO` | Opcional. Usuário do dono na página de entrar. Padrão: `wesley`. |
| `DINDIN_DONO_EMAIL` | Opcional. E-mail com que o dono também pode entrar (além do usuário). Nenhum convidado consegue usar esse e-mail. |
| `ELEVENLABS_API_KEY` | Opcional. Liga a gravação de voz no iPhone: o app grava e a ElevenLabs transforma em texto. Sem ela, o iPhone usa o microfone do teclado. Gasta créditos da conta (no máximo 60 gravações por pessoa por hora). |
| `DINDIN_VOZ_MODELO` | Opcional. Modelo de voz da ElevenLabs. Padrão: `scribe_v2`. |
| `SMTP_HOST` | Para mandar o código de senha nova. Na Hostinger: `smtp.hostinger.com`. |
| `SMTP_PORT` | Opcional. Padrão: `465`. |
| `SMTP_USER` | A caixa de e-mail que manda os códigos, ex.: `nao-responda@dablioagencia.com`. |
| `SMTP_PASS` | A senha dessa caixa de e-mail. |
| `SMTP_FROM` | Opcional. Remetente. Padrão: o mesmo de `SMTP_USER`. |
| `DINDIN_DADOS` | Opcional. Pasta dos dados. Padrão: `~/dindin-dados`, fora do site. |
| `DINDIN_DOMINIO` | Opcional. Endereço principal, sem `https://` (hoje `dindinpessoal.com.br`). Qualquer outro endereço do site leva para ele. |
| `PORT` | A Hostinger define sozinha. |

## Onde ficam os dados

- `~/dindin-dados/estado.json`: os dados do dono.
- `~/dindin-dados/backups/`: uma cópia da versão anterior a cada gravação (guarda as 200 últimas).
- `~/dindin-dados/pessoas/<id>/`: os dados e os backups de cada pessoa convidada (o id é um código interno; contas antigas usam o usuário).
- `~/dindin-dados/contas.json`: as contas dos convidados (e-mail e só o hash das senhas) e os convites (só o hash do código).
- `~/dindin-dados/segredo-sessao`: assina os logins. Se apagar, todo mundo precisa entrar de novo.

Publicar de novo não apaga nada disso.

## Trocar a senha

Rode `node criar-senha.mjs`, troque `DINDIN_SENHA_HASH` na Hostinger e reinicie o app. Todas as sessões abertas caem.

## Testar no computador

```
npm install
DINDIN_SENHA_HASH=... DINDIN_DADOS=./dados-teste PORT=5190 SMTP_HOST=teste node server.mjs
```

Com `SMTP_HOST=teste` o código sai no terminal em vez de ir por e-mail.
