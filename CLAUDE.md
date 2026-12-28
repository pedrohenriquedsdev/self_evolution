CLAUDE.md — Diretrizes do Repositório


Fluxo de Trabalho Obrigatório

1. Leia SPEC.md antes de qualquer alteração. Nunca invente requisitos fora da especificação sem confirmar.
2. Planeje antes de codar: Para cada sprint ou feature, apresente primeiro os arquivos que serão criados/alterados e aguarde aprovação.
3. TDD Estrito no Domínio (src/domain/):
	• Toda lógica de cálculo de streak, datas, percentuais e regras de negócio deve ficar isolada em funções puras dentro de src/domain/.
	• Escreva os testes em src/domain/__tests__/ antes da implementação (Red -> Green -> Refactor).
	• Rode npm run test após cada alteração e nunca avance com testes quebrando.

Padrões de Código & Arquitetura

• TypeScript Estrito: Proibido o uso de any ou @ts-ignore.
• Datas: Nunca use new Date().toISOString().split('T')[0] diretamente para data local (gera bug de fuso horário). Use sempre utilitários centralizados em src/lib/date.ts baseados em date-fns / Intl.
• Validação: Toda Server Action ou Route Handler deve validar inputs com schemas Zod antes de tocar no banco.
• Componentização: Mantenha componentes de UI enxutos; extraia lógica complexa para hooks ou funções de domínio.

Critério de Conclusão (Definition of Done)

Uma tarefa só é considerada concluída quando:
• npm run typecheck passa sem erros.
• npm run lint passa sem warnings críticos.
• npm run test passa com 100% de sucesso nas regras de negócio.
