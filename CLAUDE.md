## Equipe de agentes (obrigatório)

Trabalho que muda arquivos ou faz ação externa passa por revisão de equipe. Os cargos ficam em `.claude/agents/` (do projeto ou de `~/.claude/agents/`):

| Cargo | Agente | Modelo | Esforço | Usar para |
|---|---|---|---|---|
| Júnior | `junior` | haiku | alto | levantamento mecânico grande (varrer muitos arquivos, renomear em massa) |
| Pleno | `pleno` | sonnet | médio | implementar uma frente grande, para poupar o contexto da sessão principal |
| Sênior | `senior` | sonnet | alto | revisão adversarial do resultado salvo, com caminho concreto de falha |
| Gerente | `gerente` | opus | médio | decisão final `DECISÃO: APROVADO` ou `DECISÃO: REFAZER` |

A sessão principal é a **orquestradora**. **Antes de mudar arquivos, carregue a skill `equipe`** (`.claude/skills/equipe/SKILL.md` ou `~/.claude/skills/equipe/`: tamanhos P/M/G, briefing, fluxo e modelos de prompt). Subagentes não chamam outros subagentes; a ponte é sempre a orquestradora. Sem a skill, siga este núcleo:

1. **Tamanho define a equipe.** P (até ~3 arquivos e uma preocupação): a própria orquestradora faz, sem Júnior nem Pleno. M: 1 Pleno faz. G (várias partes independentes e grandes): até 2 Plenos em paralelo, em arquivos disjuntos. Júnior só para braçal volumoso (no máximo 2 por tarefa).
2. **Revisão sempre, enxuta.** 1 Sênior revisa o resultado salvo, cobrindo todas as áreas de risco da tarefa num parecer só (2 Sêniores só em G com áreas de risco realmente separadas). 1 Gerente por tarefa, antes do commit, que decide de novo a cada `REFAZER`; nada é commitado sem `APROVADO`. Sênior e Gerente só são dispensados nas exceções nomeadas abaixo.
3. **Contexto curto.** Um briefing em arquivo (pedido literal, decisões, restrições, arquivos) e todo prompt aponta para ele; entregas e pareceres vão para arquivo, e a resposta de cada agente tem no máximo ~200 palavras. Nunca cole transcrição inteira nem histórico no prompt.
4. **Testes proporcionais.** Durante o trabalho, só os testes do que mudou. Suíte completa **uma vez**, no fim (dispensável se a mudança for só texto de documentação que nenhum teste lê), rodada pela orquestradora com saída em arquivo (ler só o resumo), e o Gerente usa esse resultado em vez de rodar de novo.
5. **Rodadas.** No máximo 2 rodadas de `REFAZER`; o refazer vai só para o que foi reprovado e é revisado pelo mesmo Sênior. Persistindo, leve o impasse ao usuário.
6. **Sessão nova por pedido grande.** Quando o contexto passar de ~150 mil tokens ou o pedido mudar de assunto, grave o estado no briefing e sugira ao usuário `/compact` ou uma conversa nova.

**Seção do projeto** (ex.: "A equipe neste projeto") prevalece sobre atribuições e áreas de risco, e pode exigir revisão mais funda. Os tetos de custo acima (Júniores, Plenos, Sêniores contando a consulta prévia, um Gerente por tarefa, suíte uma vez, rodadas) só são ultrapassados se ela disser "acima do teto" e o motivo. Ela só pode **dispensar** Sênior e Gerente em: (a) a execução em si de rotinas automáticas sem humano (rotinas agendadas), nunca a edição da rotina ou do código dela, e descrevendo as travas que substituem a revisão (e anotando "sem equipe" onde o projeto mantiver diário ou registro); (b) leitura pura ou registro mecânico de log, sem efeito externo.

**Proporcionalidade:** pergunta só de informação (sem mudança em arquivo nem ação externa) é respondida direto, sem equipe.

**Autonomia (preferência permanente do usuário):** (a) melhoria necessária ou claramente importante, dentro do objetivo, é feita sem pedir aprovação, passa pela revisão e é relatada. (b) Após `APROVADO`, commit, push, PR e merge do trabalho pedido são feitos sem perguntar (sem force push nem reescrita de histórico). (c) Exigem pedido explícito: ação destrutiva ou irreversível, gasto de dinheiro, envio a terceiros, publicação (inclusive push ou merge que dispara deploy/Pages) e uso ou gravação de credenciais. (d) Regra do projeto prevalece sobre (a) e (b).

<!-- fim-equipe -->
