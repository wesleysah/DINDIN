# DinDin Pessoal: servidor para a Hostinger

Servidor Node.js sem dependências. Ele serve a tela do DinDin, pede uma senha e guarda os dados num arquivo JSON fora da pasta do site.

## Arquivos

- `server.mjs`: o servidor (login, `/api/state`, backups, noindex).
- `tela.html`: a tela do app, gerada por `prototipo/gerar_screen.py`. Não edite à mão, rode o gerador.
- `login.html`: a página de senha.
- `criar-senha.mjs`: gera o valor da variável `DINDIN_SENHA_HASH`.

## Variáveis de ambiente

| Nome | Para quê |
| --- | --- |
| `DINDIN_SENHA_HASH` | Obrigatória. Saída de `node criar-senha.mjs` (a parte depois do `=`). |
| `DINDIN_DADOS` | Opcional. Pasta dos dados. Padrão: `~/dindin-dados`, fora do site. |
| `PORT` | A Hostinger define sozinha. |

## Onde ficam os dados

- `~/dindin-dados/estado.json`: os dados atuais.
- `~/dindin-dados/backups/`: uma cópia da versão anterior a cada gravação (guarda as 200 últimas).
- `~/dindin-dados/segredo-sessao`: assina os logins. Se apagar, todo mundo precisa entrar de novo.

Publicar de novo não apaga nada disso.

## Trocar a senha

Rode `node criar-senha.mjs`, troque `DINDIN_SENHA_HASH` na Hostinger e reinicie o app. Todas as sessões abertas caem.

## Testar no computador

```
DINDIN_SENHA_HASH=... DINDIN_DADOS=./dados-teste PORT=5190 node server.mjs
```
