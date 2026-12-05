# DinDin Pessoal: guia de telas e funcionalidades

Material para criar um vídeo motion do DinDin.

**Todos os nomes, clientes e valores deste material são inventados.** Nada vem da conta de ninguém.

## O que está nesta pasta

| Arquivo | O que é |
| --- | --- |
| `DinDin-demo.html` | O DinDin de verdade, com dados inventados. Abre com dois cliques em qualquer navegador e funciona sem internet, a não ser pela fonte. Dá para clicar em tudo. O que você mexer some ao fechar. Nela o microfone não ouve de verdade: sempre entende a frase de exemplo "recebi 950 do Café Tropeiro hoje". Para ver como no celular, aperte F12 e ligue o modo celular (Ctrl+Shift+M). |
| `telas/` | 29 fotos das telas no tamanho de iPhone (390×844, em alta: 1170×2532). |
| `dados-ficticios.json` | Os dados inventados usados nas fotos. |
| `GUIA-DO-DINDIN.md` | Este guia. |

## O que é o DinDin

O DinDin é um app de finanças pessoais para quem trabalha por conta própria: designer, freelancer, MEI, prestador de serviço. É feito para o celular (cerca de 70% do uso), mas funciona também no computador. Abre pelo navegador no endereço **dindinpessoal.com.br** e pode ser colocado na tela inicial como um app.

A ideia central: **ver num relance quanto entrou, quanto saiu e quanto ainda falta receber ou pagar no mês**, e lançar uma conta em segundos, até por voz.

Pontos fortes para mostrar no vídeo:
- **Lançar por voz:** a pessoa fala "paguei 150 de luz ontem" e o DinDin preenche valor, descrição, data, categoria e "pago" sozinho.
- **Saldo do mês na hora:** o cartão verde mostra o saldo, e logo abaixo vêm receitas e despesas, com o que já entrou ou saiu e o que falta.
- **Contas fixas e parceladas:** aluguel e clientes mensais se repetem todo mês sozinhos. Parcelas (ex.: notebook em 10x) aparecem como "7/10".
- **Pagamento parcial:** um cliente pagou metade? Registra-se só o que entrou e o DinDin mostra quanto falta.
- **Painel com gráficos:** mês a mês, clientes fixos x extras, ranking de clientes, visão do ano e gastos por categoria.
- **Clientes com CNPJ:** cadastro dos clientes com razão social e CNPJs, com botão de copiar.
- **Privacidade:** botão de olho que esconde os valores, e cada pessoa tem o seu DinDin, que ninguém mais vê.
- **Convite por link:** o dono gera um link; quem recebe cria a própria conta com e-mail e senha e começa com o app vazio.

## Visual (identidade)

- **Fonte:** Figtree (Google Fonts), pesos 400 a 800. Os números grandes usam 800.
- **Cor principal:** verde DinDin `#00873C`. O cartão do topo vai de `#00A84C` para `#006A2F`, em degradê.
- **Receitas:** verde `#0E8A43`, com fundo suave `#DDF3E5`.
- **Despesas:** vermelho `#D63A2B`, com fundo suave `#FCE4E0`.
- **Fundo:** `#F2F5F3`. Cartões brancos `#FFFFFF` com cantos bem arredondados (22px) e sombra leve.
- **Texto:** `#0F1A14`. Texto secundário: `#647069`.
- **Modo escuro:** automático, segue o celular. Fundo `#0A0F0C`, verde `#3DDC84` (fotos 29 e 30).
- **Ícone:** quadrado verde com "DIN DIN" em branco, em duas linhas.
- **Movimento no app:** as janelas sobem de baixo, como gavetas, com curva suave `cubic-bezier(.32,.72,0,1)`.
- **Estilo:** fintech limpo, cartões brancos sobre fundo cinza-esverdeado e botões redondos de ação rápida.

## Estrutura da tela

De cima para baixo:
1. **Topo:** ícone DinDin + "Minhas finanças". À direita ficam 4 botões redondos: olho (esconder valores), baixar backup, restaurar backup e minha conta.
2. **Cartão verde (herói):**
   - Setas para trocar de período, com o nome do período no meio (ex.: "Dezembro 2026").
   - Seletor Mês / Trimestre / Semestre / Ano.
   - **Saldo atual**, em número grande.
3. **Cartão de resumo:**
   - **Receitas:** total, barra de progresso, Recebido e A receber.
   - **Despesas:** total, barra, Pago e Não pago.
4. **Ações rápidas:** 4 botões redondos, Receita, Despesa, Pendentes e Categorias.
5. **Conteúdo da aba** escolhida.
6. **Barra de baixo:**
   - Abas Lançamentos, Painel e Clientes.
   - No meio, um **botão verde grande de microfone** (lançar por voz).
   - À direita, **+ Novo**.

## As telas, uma por uma

| Foto | Tela | O que mostra |
| --- | --- | --- |
| 01-inicio | Início | Dezembro 2026, saldo R$ 571,93, receitas R$ 13.914,30 e despesas R$ 6.294,76. Logo abaixo do topo, a barrinha "Colocar o DinDin na tela inicial". |
| 02-como-colocar-na-tela-inicial | Colocar na tela inicial | Janela com o passo a passo do iPhone (Safari) e do Android. |
| 03 e 04-lista-de-lancamentos | Lançamentos | Lista por dia. Cada item tem um círculo com a letra da categoria, o nome, a categoria e se é "Fixa", o valor (verde se entrou, vermelho com "-" se saiu) e a etiqueta Pago, Não pago, Não recebido ou Parcial. Em cima ficam a busca e os filtros Tudo, Receitas, Despesas e Só pendentes. |
| 05-pendentes | Pendentes | Só o que ainda não foi pago ou recebido. |
| 06 e 07-periodo | Trimestre e Ano | O mesmo resumo, somando 3 meses ou o ano todo. |
| 08-valores-ocultos | Olho fechado | Todos os valores ficam borrados, para usar o app em público. |
| 09-painel-grafico | Painel: mês a mês | Barras verdes (receitas) e vermelhas (despesas) de jan a dez. Tocar num mês abre esse mês. |
| 10-painel-fixo-x-extra | Fixo x Extra | Quanto veio de clientes fixos (71%) e de trabalhos extras (29%), com gráfico. |
| 11-painel-ranking-clientes | Ranking de clientes | Quem mais pagou no período, com barra e porcentagem. |
| 12-painel-visao-do-ano | Visão do ano | Tabela mês a mês com receitas, despesas e saldo. |
| 13-painel-por-categoria | Por categoria | Quanto foi para cada categoria (Moradia, Cartão, Lazer…), com barras coloridas. |
| 14-clientes | Clientes | Cartões com nome, razão social, CNPJ (botão Copiar), observação e "Recebido em 2026". |
| 15-cliente-aberto | Editar cliente | Nome no app, razão social, vários CNPJs com rótulo (Matriz, Loja…) e observações. |
| 16 e 17-nova-receita | Novo lançamento | Despesa ou Receita no topo e o valor bem grande no meio (R$ 1.500,00). Abaixo ficam "Total recebido", descrição, data (com Hoje e Ontem), categoria em etiquetas coloridas, repetição e observações. |
| 18-nova-despesa-parcelada | Despesa parcelada | Repetição Única, Fixa mensal ou Parcelada, com total de parcelas e "começa na parcela". |
| 19 e 19b-editar-lancamento-parcial | Recebimento parcial | Site de R$ 2.200,00: já recebido R$ 1.100,00 e pendente R$ 1.100,00. |
| 20-registrar-pagamento | Registrar recebimento | Três quadrinhos (Total, Recebido, Pendente) e o campo "Valor recebido agora". |
| 21-categorias | Categorias | Lista de categorias de despesa e de receita. Dá para trocar a cor, renomear, apagar e criar. |
| 22-lancar-por-voz | Lançar por voz | Janela com o microfone verde pulsando, ondas de som e "Ouvindo…". |
| 24-voz-formulario-preenchido | Depois da voz | Disse "paguei 150 de luz ontem" e o DinDin preencheu Despesa, R$ 150,00, "Luz", Pago, data de ontem e categoria Moradia. Só falta tocar em Salvar. |
| 25-minha-conta | Minha conta | Convidar pessoas, como colocar na tela inicial e sair deste aparelho. |
| 26-convite-gerado | Convite gerado | Link pronto, com botões Copiar e Enviar. Vale 7 dias e serve para uma pessoa. |
| 27-tela-de-entrar | Entrar | Fundo verde, ícone, "DinDin Pessoal: Suas finanças, só para você.", e-mail, senha e "Esqueci minha senha". |
| 28-tela-do-convite | Criar conta | "Crie seu DinDin": e-mail, senha e repetir senha. "Seu DinDin começa vazio e é só seu." |
| 29 e 30-modo-escuro | Modo escuro | Início e painel no tema escuro. |

## Como cada coisa funciona

**Lançar uma conta (jeito normal)**
1. Toca em **+ Novo**, **Receita** ou **Despesa**.
2. Digita o valor. Ele aparece grande, já formatado em reais.
3. Escreve a descrição, escolhe a data (Hoje e Ontem num toque) e a categoria.
4. Escolhe se é única, fixa todo mês ou parcelada.
5. Toca em **Salvar**. A lista e os totais se atualizam na hora.

**Lançar por voz**
1. Toca no **microfone verde** do meio da barra.
2. Fala do jeito que falaria com alguém: "recebi 950 do Café Tropeiro hoje", "paguei 150 de luz ontem".
3. O DinDin entende e abre o formulário já preenchido, com a frase que ouviu em cima ("Você disse: …").
4. Confere e toca em **Salvar**.

**Marcar como pago ou registrar parte do pagamento**
- A etiqueta ao lado de cada valor (Não pago ou Não recebido) abre "Registrar pagamento".
- Dá para lançar só uma parte. O item fica "Parcial" e mostra quanto falta.

**Contas fixas e parcelas**
- Uma conta **fixa** (aluguel, cliente mensal) aparece sozinha todo mês. Mudou o valor? Escolhe se vale "só este mês" ou "este e os próximos".
- Uma compra **parcelada** cria todas as parcelas de uma vez e mostra "3/10", "4/10"…

**Pendentes e atrasados**
- **Pendentes** junta tudo o que falta pagar ou receber.
- O que passou da data aparece como atrasado.

**Painel**
- Mostra gráficos do ano, o peso dos clientes fixos contra os extras, o ranking de quem mais pagou e os gastos por categoria.

**Clientes**
- Cadastro com razão social e vários CNPJs, e botão de copiar o CNPJ (útil para emitir nota).
- Mostra quanto cada cliente já pagou no ano. Ele usa o mesmo nome dos lançamentos.

**Privacidade e segurança**
- O olho esconde todos os valores.
- Cada pessoa tem a própria conta, com e-mail e senha. Ninguém vê os dados de outra pessoa, nem quem convidou.
- Se esquecer a senha, chega um código de 6 números no e-mail.
- Há botões para baixar e restaurar um backup.

**Convidar alguém**
1. Em **Minha conta**, toca em **Gerar link de convite**.
2. Manda o link (Copiar ou Enviar).
3. A pessoa abre, cadastra e-mail e senha e ganha um DinDin vazio, só dela.

**Usar como app**
- Pelo Safari (iPhone) ou Chrome (Android), dá para colocar o DinDin na tela inicial. Ele abre em tela cheia, como um app instalado.
- A barrinha do topo e o botão em Minha conta ensinam o passo a passo.

## Ideias de cenas para o motion (sugestão)

1. Celular na mão: a pessoa toca no microfone e fala "recebi 950 do Café Tropeiro hoje". O formulário se preenche sozinho (fotos 22 → 24).
2. O saldo do cartão verde sobe (01).
3. Rolagem rápida pela lista com as etiquetas Pago e Não recebido (03, 04).
4. Painel com as barras crescendo mês a mês (09) e o ranking de clientes (11).
5. O olho fechando e os valores borrando: "suas finanças, só para você" (08).
6. Fecho com o ícone e o endereço **dindinpessoal.com.br** (27).

## Como manter este material atualizado

Quando o DinDin mudar, é só pedir ao Claude: "atualize o material do motion".
1. A demonstração é montada a partir da tela de verdade (`servidor/tela.html`) com o comando:
   ```
   python material-motion/gerar_demo.py .
   ```
2. Depois, as fotos da pasta `telas/` são tiradas de novo, abrindo a demonstração no tamanho de iPhone.
