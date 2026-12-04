# DinDin Pessoal: servidor para a Hostinger

Servidor Node.js sem dependências. Ele serve a tela do DinDin, pede uma senha e guarda os dados num arquivo JSON fora da pasta do site.

## Arquivos

- `server.mjs`: o servidor (login, `/api/state`, backups, noindex).
- `tela.html`: a tela do app, gerada por `prototipo/gerar_screen.py`. Não edite à mão, rode o gerador.
- `login.html`: a página de entrar (usuário e senha).
- `convite.html`: a página onde a pessoa convidada cria o próprio acesso.
- `conta.js`: a janela "Minha conta" (botão Sair para todos; convidar, senha nova e pausar acesso só para o dono).
- `criar-senha.mjs`: gera o valor da variável `DINDIN_SENHA_HASH`.

## Convites

O dono toca em "Minha conta" (o bonequinho no topo), gera um link e manda para a pessoa. O link vale 7 dias e serve para uma pessoa só. Quem abre escolhe um usuário e uma senha e ganha um DinDin vazio, só dele. Ninguém vê os dados de outra pessoa. Na mesma janela o dono pode pausar e liberar o acesso de cada um (os dados ficam guardados) e gerar um link de senha nova para quem esqueceu (vale 3 dias, uma vez só).

## Variáveis de ambiente

| Nome | Para quê |
| --- | --- |
| `DINDIN_SENHA_HASH` | Obrigatória. Senha do dono: saída de `node criar-senha.mjs` (a parte depois do `=`). |
| `DINDIN_DONO` | Opcional. Usuário do dono na página de entrar. Padrão: `wesley`. |
| `ELEVENLABS_API_KEY` | Opcional. Liga a gravação de voz no iPhone: o app grava e a ElevenLabs transforma em texto. Sem ela, o iPhone usa o microfone do teclado. Gasta créditos da conta (no máximo 60 gravações por pessoa por hora). |
| `DINDIN_VOZ_MODELO` | Opcional. Modelo de voz da ElevenLabs. Padrão: `scribe_v2`. |
| `DINDIN_DADOS` | Opcional. Pasta dos dados. Padrão: `~/dindin-dados`, fora do site. |
| `PORT` | A Hostinger define sozinha. |

## Onde ficam os dados

- `~/dindin-dados/estado.json`: os dados do dono.
- `~/dindin-dados/backups/`: uma cópia da versão anterior a cada gravação (guarda as 200 últimas).
- `~/dindin-dados/pessoas/<usuário>/`: os dados e os backups de cada pessoa convidada.
- `~/dindin-dados/contas.json`: as contas dos convidados (só o hash das senhas) e os convites (só o hash do código).
- `~/dindin-dados/segredo-sessao`: assina os logins. Se apagar, todo mundo precisa entrar de novo.

Publicar de novo não apaga nada disso.

## Trocar a senha

Rode `node criar-senha.mjs`, troque `DINDIN_SENHA_HASH` na Hostinger e reinicie o app. Todas as sessões abertas caem.

## Testar no computador

```
DINDIN_SENHA_HASH=... DINDIN_DADOS=./dados-teste PORT=5190 node server.mjs
```
