# Tarefas do MVP (aprovadas em 2026-12-29)

Uma por vez, com TDD e revisão ao fim de cada.

- **T0. Docs:** incluir a exportação JSON na spec e no plano, salvar estas tarefas em `docs/TASKS.md`. (concluída)
- **T1. Esqueleto:** solução .NET, app Vite/React, testes, lint, typecheck e PostgreSQL em Docker. Aceite: tudo roda e passa. (concluída, em revisão)
- **T2. Deploy inicial:** Dockerfile, Render e Neon com uma página de saúde. Você cria as contas e informa os segredos no painel.
- **T3. Domínio de datas e frequências:** datas locais, diária, dias específicos, N vezes por semana.
- **T4. Domínio de streak e percentuais:** funções puras para dia, semana, mês e ano.
- **T5. Banco local:** hábitos e registros no IndexedDB (Dexie).
- **T6. Gestão de hábitos:** criar, editar e arquivar, nos tipos sim/não e quantidade.
- **T7. Tela Hoje:** registro em um toque e correção de dias passados.
- **T8. Visões de semana e mês.**
- **T9. Visão de ano.**
- **T10. Login:** usuário único, cookie de longa duração, limite de tentativas.
- **T11. API de sincronização:** tabelas, migração e `POST /api/sync` com conflito por `updatedAt`.
- **T12. Sincronização no cliente:** fila offline, envio automático ao reconectar, sem duplicatas.
- **T13. PWA:** manifest, ícones, service worker e instalação no celular e no PC.
- **T14. Exportação JSON:** baixar todos os hábitos e registros.
- **T15. E2E e aceite:** Playwright offline e em dois dispositivos, revisão dos 7 critérios da spec.

## Observações

- O deploy vem cedo (T2) para validar o custo zero antes de construir o resto.
- O login (T10) vem antes de qualquer dado ir para o servidor.
- A importação do JSON fica fora do MVP, salvo se você pedir.
