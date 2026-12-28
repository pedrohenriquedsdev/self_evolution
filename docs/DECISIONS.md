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

## Sprint 3

16. Card "Lendo agora", drawer e visão anual só leem dados de leitura. Registrar páginas fica para o Sprint 4/5.
17. Hábitos só são arquivados (sem desarquivar). Ficam somente leitura e aparecem nas datas anteriores.
18. Mudar meta ou frequência recalcula o histórico. O tipo de meta não muda se houver logs.
19. Check-in retroativo vale da criação do hábito até hoje.
20. X_PER_WEEK só entra no percentual do dia quando feito. Na aderência semanal vale feitos sobre a meta.
21. Consistência mensal segue o completionRate. Uma semana pertence ao mês da sua segunda-feira.
22. Maior streak do ano: streaks em dias têm prioridade sobre streaks em semanas.
23. Média de páginas/dia: da primeira sessão do ano até hoje.
24. Consistência e páginas são dois gráficos separados, para evitar eixo duplo.
25. Testes E2E (Playwright) ficam para o Sprint 5.

## Sprint 4

26. O Sprint 4 grava livro e sessão. O gatilho para os hábitos fica para o Sprint 5.
27. A data da sessão é sempre hoje.
28. Só a última sessão do livro pode ser excluída. A página volta ao início dela, sem nunca avançar.
29. Progresso em livro WANT_TO_READ, PAUSED ou ABANDONED muda para READING e preenche `started_at`.
30. Baixar a página de livro COMPLETED volta para READING e limpa `finished_at` (substitui parte da decisão 15).
31. Livro só é excluído sem sessões e sem citações.
32. Busca: Open Library primeiro, Google Books como complemento. `GOOGLE_BOOKS_API_KEY` é opcional.
33. Dados importados são revisados antes de salvar. `total_pages` é obrigatório.
34. Capas guardam só a URL (https).
35. ISBN repetido gera aviso, não bloqueio. ISBN com dígito verificador inválido é rejeitado.
36. Edição não altera a página atual. COMPLETED por edição exige estar na última página. Livro criado como COMPLETED nasce na última página, sem sessões.

## Sprint 5

37. O gatilho leitura->hábito vale só para leituras novas.
38. Excluir sessão subtrai as páginas do dia nos hábitos quantitativos vinculados, sem ficar negativo. BOOLEAN não é desmarcado. Um hábito vinculado depois da sessão também é subtraído.
39. Importação só em JSON e substitui tudo. CSV é apenas exportação (diverge do SPEC §6).
40. Antes de importar, os dados atuais são salvos em JSON em `backups/` (ou `BACKUP_DIR`).
41. CSV por tabela, com células iniciadas por `=`, `+`, `-` ou `@` neutralizadas.
42. Download `.sqlite` só com banco local (`file:`).
43. `dev` e `start` escutam só em `127.0.0.1`: o app não tem autenticação.
44. E2E com Playwright, Edge instalado e banco temporário. Busca externa fica fora.
