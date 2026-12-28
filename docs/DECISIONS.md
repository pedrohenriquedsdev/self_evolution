# Decisões que complementam o SPEC.md

Aprovadas em 2026-12-28.

1. Driver: LibSQL (`@libsql/client`).
2. FKs com `ON DELETE RESTRICT`; hábitos usam `archived_at`.
3. Seed: 3 hábitos, 3 livros, 90 dias.
4. SPECIFIC_DAYS: log em dia não agendado é neutro.
5. Dias da semana em ISO: 1 = segunda, 7 = domingo. `0` é inválido.
6. X_PER_WEEK: semana de segunda a domingo. A primeira semana parcial conta se atingir a meta e não quebra o streak se não atingir.
7. completionRate: hoje em aberto fica fora do denominador; resultado arredondado para inteiro.
8. Pacing: contagem inclusiva de dias (hoje e a data alvo contam). Sem indicador de "atrasado".
9. Sync: correção para página menor não altera o log do hábito.
10. Sync: hábitos arquivados são ignorados.
11. Sync: `newPage === total_pages` muda o status para COMPLETED automaticamente.
12. Sync: um único ponto de entrada. Registrar sessão atualiza `current_page`; atualizar página cria a sessão. Nunca soma duas vezes.
13. Logs anteriores a `created_at` são ignorados no streak e no completionRate.
14. Hábito arquivado: métricas congelam em `archived_at`, tratado como o "hoje" do hábito.
15. Sync: correção para página menor atualiza `current_page`, sem sessão, sem mudar status.
