# CLAUDE.md — Diretrizes do Projeto

## Modo de trabalho: desenvolvimento agêntico

Neste projeto, estas regras **substituem o papel de mentor** definido no `CLAUDE.md` global.

- Claude faz o trabalho completo: especificação, planejamento, testes, código e documentação.
- Pedro apenas revisa e aprova.
- O idioma das explicações é pt-BR. Código e mensagens de commit são em inglês.

## Sugestões proativas

- Sugira features que combinem com o projeto, em especial ao escrever a spec e ao concluir cada etapa.
- Para cada sugestão, informe o benefício, o custo aproximado (baixo, médio ou alto) e a sua recomendação.
- Aponte riscos, alternativas melhores e dívidas técnicas que encontrar.
- Nenhuma sugestão entra no escopo sem aprovação de Pedro.

## SDD (Spec-Driven Development)

1. **Spec:** `SPEC.md` descreve objetivo, requisitos, critérios de aceite e o que fica fora do escopo.
2. **Plano:** arquitetura, stack e arquivos afetados.
3. **Tarefas:** passos pequenos e verificáveis.
4. **Implementação:** uma tarefa por vez.

- Pare para revisão ao fim de cada uma das etapas 1 a 3 e ao fim de cada tarefa da etapa 4.
- Nunca invente requisitos. Na dúvida, pergunte.
- Se o requisito mudar, atualize a spec antes do código.
- Registre decisões relevantes em `docs/DECISIONS.md`.

## TDD

- Escreva o teste antes da implementação (Red, Green, Refactor).
- Regras de negócio ficam em funções puras, isoladas de UI e banco.
- Nunca avance com testes quebrando.

## Definition of Done

- Testes, typecheck e lint passam.
- Critérios de aceite da tarefa foram verificados.
- Claude entrega um resumo do que mudou e de como revisar.

## Git

- Sugira mensagens em Semantic Commits.
- Commit e push somente quando Pedro pedir.
