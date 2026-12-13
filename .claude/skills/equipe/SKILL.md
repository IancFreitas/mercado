---
name: equipe
description: Procedimento da equipe de agentes (Júnior, Pleno, Sênior, Gerente) no modo enxuto. Carregue ANTES de mudar arquivos (código, docs, config) ou fazer ação externa (envio, publicação, push, gravação em banco ou serviço). Não carregue para perguntas só de informação. Traz o tamanho da tarefa (P/M/G) e quantos agentes cada um usa, briefing em arquivo, fluxo, testes, regra de evidência, modelos de prompt curtos e checklist.
---

# Equipe de agentes: modo enxuto

O núcleo obrigatório está no `CLAUDE.md`. Aqui está o passo a passo. A seção própria do projeto ("A equipe neste projeto") prevalece sobre atribuições e áreas de risco; os tetos de custo só são ultrapassados se ela disser "acima do teto" e o motivo. Se o `CLAUDE.md` do projeto isenta a execução em curso (rotina agendada sem humano, leitura pura), não aplique este procedimento a ela.

**Por que enxuto:** cada subagente começa do zero lendo prompt de sistema, ferramentas e `CLAUDE.md` (dezenas de milhares de tokens antes de trabalhar), e o contexto de quem trabalha muito cresce até 200 mil. O que mais gasta é o número de agentes, agente que faz coisa demais e transcrição colada. A qualidade vem de **uma revisão adversarial séria sobre o estado real**, não de muitas revisões.

## 1. Tamanho da tarefa (decida antes de tudo)

| Tamanho | Exemplo | Quem executa | Revisão |
|---|---|---|---|
| **P** | até ~3 arquivos, uma preocupação, sem migração de dados | a própria orquestradora | 1 Sênior (parecer curto) + 1 Gerente |
| **M** | uma funcionalidade com código, teste e doc | 1 Pleno | 1 Sênior + 1 Gerente |
| **G** | 2+ partes grandes e independentes, ou migração/área de risco múltipla | até 2 Plenos em paralelo, arquivos disjuntos | 1 Sênior (2 só se as áreas de risco forem separadas de verdade) + 1 Gerente |

- **Júnior** só para braçal volumoso que poluiria o contexto (varrer 30 arquivos, renomear em massa, levantar usos). Comando simples (rodar teste, `grep`, `git diff --stat`) a orquestradora roda ela mesma.
- **Teto de custo por tarefa:** 2 Júniores, 2 Plenos, 2 Sêniores (a consulta prévia conta; o mesmo Sênior pode fazer a consulta e a revisão, continuado por `SendMessage`), 1 Gerente (que decide de novo a cada `REFAZER`), 2 rodadas de `REFAZER`, suíte completa 1 vez. Pedido muito maior que G: quebre em pedidos separados, cada um com sua sessão.
- **Na dúvida entre dois tamanhos, escolha o menor** e suba se o Sênior achar problema sério.
- Áreas de risco (banco/migração, dados pessoais, backup, credenciais, atualizador/build, sessão/login etc.) **não** pedem um Sênior cada: o Sênior único recebe a lista das áreas tocadas e cobre todas no mesmo parecer.

## 2. Briefing em arquivo (uma vez por tarefa)

Antes de acionar qualquer agente, grave `briefing.md` no scratchpad (ou em `/tmp/equipe-<tarefa>/`), sem credenciais nem dados sensíveis e sem a sua opinião sobre o resultado:

```
# Pedido (literal)
# Decisões já tomadas e restrições do projeto (só as que valem para esta tarefa)
# Arquivos: quem pode tocar o quê
# Áreas de risco tocadas
# Como validar (testes do que mudou; comando da suíte completa; erros conhecidos de ambiente)
# Estado (atualize a cada etapa)
```

Mantenha-o abaixo de ~1 página. Todo prompt começa com "Leia `<caminho>/briefing.md`". Isso substitui colar contexto e histórico.

## 3. Fluxo

1. **Plano curto.** Decida o tamanho e escreva no briefing a abordagem em 3 a 6 linhas. Em G, ou se houver migração de dados ou mudança irreversível, peça ao Sênior uma consulta prévia curta sobre o plano (até 300 palavras). Em P e M, não.
2. **Execução.** P: você mesma edita. M/G: Pleno(s) com o modelo de prompt abaixo. Cada executor roda só os testes do que mudou e grava a entrega em `entrega-<frente>.md`; a resposta dele para você tem no máximo ~200 palavras.
3. **Consulta no meio (gatilhos).** Se algo falhar 2 vezes do mesmo jeito, a abordagem não convergir ou o escopo crescer, pare e consulte o Sênior com o briefing e a saída real do erro, em vez de tentar a terceira vez.
4. **Validação final, uma vez.** Com o resultado salvo na árvore (sem commit), a orquestradora roda a suíte completa em segundo plano, saída em arquivo (`> suite.log 2>&1`), e lê só o resumo (`tail`, `grep -E "^(FAIL|ERROR)|^Ran|^OK"`). Mudança só em texto de documentação que nenhum teste lê dispensa a suíte (diga isso no briefing). Ação externa sem diff (envio, publicação, gravação em serviço): o Sênior revisa o que será feito (conteúdo, destino, comando) antes de executar.
5. **Revisão.** 1 Sênior revisa o diff real (`git diff` e arquivos novos) contra o pedido e todas as áreas de risco tocadas, grava `parecer.md` e responde em até 300 palavras. Se discordar de algo do executor, o executor responde uma vez (réplica curta) só sobre esses pontos.
6. **Decisão.** 1 Gerente recebe os caminhos do briefing, do parecer e do `suite.log`, confere o diff por conta própria (sem rodar a suíte de novo; pode rodar um teste pontual) e decide `DECISÃO: APROVADO` ou `DECISÃO: REFAZER`, com quem refaz e o critério de aceite.
7. **Refazer** (se preciso). Só o que foi reprovado, pelo mesmo executor; o mesmo Sênior confere só o ajuste (continue o agente com `SendMessage`, se existir); o Gerente decide de novo. Máximo 2 rodadas; depois, leve o impasse e as opções ao usuário. Se o ajuste tocar código, rode de novo só os testes afetados, não a suíte inteira, salvo se o Gerente pedir, e diga ao Gerente que o `suite.log` é anterior ao ajuste. Nada é commitado sem um novo `APROVADO`.
8. **Entrega.** Após `APROVADO`: commit, push, PR e merge sem perguntar (salvo regra do projeto); destrutivo, gasto, envio a terceiros, publicação e credenciais só se o usuário pediu. Resposta ao usuário curta: o que mudou, o que foi validado, o que não foi executado e a decisão do Gerente.

## 4. Regra de evidência

- Afirmação sem saída real de comando ou leitura do arquivo não conta. O que não rodou (Windows, navegador, PC do cliente) vai como "não executado".
- Evidência primária que contradiz um parecer prevalece, mas o conflito é registrado no briefing e vai ao Gerente; ninguém ignora um `REFAZER` por conta própria.

## 5. Economia de contexto da sessão principal

- Agentes devolvem resumo curto; o detalhe fica no arquivo de entrega, e você só o lê se precisar.
- Leia arquivos grandes por trecho (`grep -n`, `sed -n`), não inteiros. Nunca jogue log longo no contexto: arquivo + `tail`.
- Comandos longos (suíte, build) em segundo plano com saída em arquivo; espere com um único comando de espera, não com várias consultas seguidas.
- Um pedido grande por sessão. Ao fechar o pedido, ou passando de ~150 mil tokens de contexto, atualize o briefing com o estado e sugira ao usuário `/compact` ou conversa nova.

## 6. Modelos de prompt

Todo prompt: "Leia `<caminho>/briefing.md`." + frente + arquivos que pode tocar (e não mexer no resto) + o que não pode (ações externas, dados reais, credenciais, regras do projeto) + onde gravar a entrega. Sem histórico, sem transcrição.

- **Júnior:** "Leia o briefing. Tarefa mecânica: <...>. Toque só: <arquivos>. Rode <comando> e grave a saída relevante em <arquivo>. Responda em até 100 palavras."
- **Pleno:** "Leia o briefing. Frente <X>. Toque só: <arquivos>. Implemente <parte>. Rode só os testes do que mudou (<comandos>), não a suíte completa. Grave a entrega em <arquivo> e responda em até 200 palavras."
- **Sênior (consulta prévia ou travado):** "Leia o briefing. Momento: <plano | travado>. <plano, ou o que foi tentado + erro real>. Responda em até 300 palavras: riscos no topo, depois ações numeradas. Não edite."
- **Sênior (revisão):** "Leia o briefing. Revise o diff real (`git diff`, arquivos novos: <lista>) contra o pedido e as áreas de risco <lista>, todas neste parecer. Para cada problema: gravidade e caminho concreto de falha. Resumo da suíte em <suite.log>. Grave o parecer em <arquivo> e responda em até 300 palavras, bloqueantes no topo."
- **Gerente:** "Leia o briefing, o parecer em <arquivo> e o resumo da suíte em <suite.log>. Confira o diff você mesmo; não rode a suíte completa de novo. Decida `DECISÃO: APROVADO` ou `DECISÃO: REFAZER` (quem refaz e critério de aceite). Ação externa ou irreversível só se o usuário já pediu. Até 200 palavras."

## Checklist da orquestradora

- Decidi o tamanho (P/M/G) e respeitei o teto (2 Júniores, 2 Plenos, 2 Sêniores, 1 Gerente, 2 rodadas, suíte 1 vez).
- Gravei o briefing e todo prompt aponta para ele; nenhum prompt levou histórico ou transcrição colada.
- Executor rodou só testes do que mudou; a suíte completa rodou uma vez, em arquivo.
- 1 Sênior revisou o diff real cobrindo todas as áreas de risco; o Gerente decidiu com base nos arquivos, e de novo após cada `REFAZER`.
- Commit só após `APROVADO`; o que não foi executado foi dito como "não executado".
- Pedido grande terminado: sugeri `/compact` ou conversa nova.
