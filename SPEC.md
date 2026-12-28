SPEC.md — Sistema Pessoal de Hábitos & Biblioteca Virtual


1. Visão do Produto & Princípios

Aplicação web local-first (com opção de sync na nuvem) para rastreamento de hábitos de alta precisão e gestão completa de leitura. O sistema deve operar com latência zero, interface minimalista focada em execução diária e integração nativa entre o progresso de leitura e a consistência de hábitos.

2. Stack Tecnológica & Arquitetura

• Framework: Next.js 15+ (App Router, Server Actions, TypeScript estrito).
• Estilização & UI: Tailwind CSS, shadcn/ui, Lucide Icons, Recharts (gráficos anuais/mensais).
• Banco de Dados & ORM: SQLite (via better-sqlite3 ou LibSQL/Turso) + Drizzle ORM (garante portabilidade, backup em arquivo único e zero custo de infraestrutura).
• Validação: Zod (validação compartilhada entre cliente, Server Actions e banco).
• Testes (TDD Obrigatório): Vitest (regras de negócio, datas, streaks) + Playwright (fluxos E2E críticos).

3. Modelagem de Dados (Schema Detalhado)


3.1. habits (Definição do Hábito)

• id: UUID (PK)
• title: String (ex: "Ler 20 páginas", "Treinar", "Beber água")
• description: String (nullable)
• category: Enum (HEALTH, STUDY, READING, MINDSET, FINANCE, OTHER)
• icon & color: String (identificação visual)
• goal_type: Enum (BOOLEAN, QUANTITATIVE)
• target_value: Integer (default: 1 para boolean; ex: 20 para páginas, 2000 para ml)
• unit: String (nullable — ex: "páginas", "ml", "minutos")
• frequency_type: Enum (DAILY, SPECIFIC_DAYS, X_PER_WEEK)
• frequency_days: JSON Array (ex: [1,2,3,4,5] para Seg–Sex, usado se SPECIFIC_DAYS)
• frequency_target: Integer (ex: 3 para 3x na semana, usado se X_PER_WEEK)
• is_reading_linked: Boolean (se true, recebe atualizações automáticas do módulo de livros)
• archived_at: Timestamp (nullable — soft delete para preservar histórico)
• created_at: Timestamp

3.2. habit_logs (Registros Diários)

• id: UUID (PK)
• habit_id: UUID (FK -> habits.id)
• date: String (YYYY-MM-DD — chave normalizada no fuso local, sem problemas de UTC shift)
• value: Integer (valor registrado no dia; ex: 1 ou 25 páginas)
• completed: Boolean (value >= habit.target_value)
• note: String (nullable — micro-diário do dia)
• Constraint: UNIQUE(habit_id, date)

3.3. books (Acervo da Biblioteca)

• id: UUID (PK)
• isbn: String (nullable, indexado)
• title: String
• subtitle: String (nullable)
• authors: JSON Array de Strings
• publisher: String (nullable)
• published_year: Integer (nullable)
• genre: String
• cover_url: String (nullable)
• format: Enum (PHYSICAL, EBOOK, AUDIOBOOK)
• status: Enum (WANT_TO_READ, READING, COMPLETED, PAUSED, ABANDONED)
• total_pages: Integer (> 0)
• current_page: Integer (default: 0, <= total_pages)
• started_at: String (YYYY-MM-DD, nullable)
• finished_at: String (YYYY-MM-DD, nullable)
• target_finish_date: String (YYYY-MM-DD, nullable — para cálculo de meta reversa)
• rating: Integer (1 a 5, nullable)
• review: Text (nullable)
• created_at: Timestamp

3.4. reading_sessions (Histórico Granular de Leitura)

• id: UUID (PK)
• book_id: UUID (FK -> books.id)
• date: String (YYYY-MM-DD)
• start_page: Integer
• end_page: Integer
• pages_read: Integer (end_page - start_page)
• duration_minutes: Integer (nullable)
• notes: Text (nullable)

3.5. book_highlights (Citações & Fichamento)

• id: UUID (PK)
• book_id: UUID (FK -> books.id)
• page_number: Integer (nullable)
• chapter: String (nullable)
• quote: Text
• personal_thought: Text (nullable)
• tags: JSON Array de Strings
• created_at: Timestamp

4. Regras de Negócio & Motores de Cálculo (Core Domain)


4.1. Motor de Streak (Sequência Inteligente)

• Hábitos DAILY: Incrementa a cada dia consecutivo com completed = true. Se hoje ainda não foi concluído, mantém o streak de ontem ativo até o fim do dia atual.
• Hábitos SPECIFIC_DAYS: Dias não agendados (ex: sábado e domingo) são neutros — não incrementam nem quebram o streak.
• Hábitos X_PER_WEEK: Calcula o streak em semanas consecutivas em que soma(dias concluídos na semana) >= frequency_target.
• Deve retornar sempre: currentStreak, longestStreak e completionRate (%).

4.2. Integração Automática (Biblioteca -> Hábitos)

• Sempre que uma reading_session for criada ou current_page de um livro for atualizado:
	1. Calcular deltaPages = newPage - previousPage (se > 0).
	2. Criar registro em reading_sessions com a data atual.
	3. Buscar todos os hábitos ativos com is_reading_linked = true.
	4. Fazer UPSERT em habit_logs para a data da sessão:
		• Se goal_type === 'BOOLEAN', marcar value = 1, completed = true.
		• Se goal_type === 'QUANTITATIVE', somar deltaPages ao value do dia e recalcular completed = (newValue >= target_value).
	5. Se newPage === total_pages, sugerir ou mudar automaticamente status para COMPLETED e preencher finished_at.

4.3. Meta de Leitura Reversa (Pacing)

• Para livros com status = READING e target_finish_date preenchida:
	• remainingPages = total_pages - current_page
	• remainingDays = max(1, daysBetween(today, target_finish_date))
	• dailyTarget = ceil(remainingPages / remainingDays)
	• Exibir indicador na Visão Diária: "Faltam X páginas/dia para terminar [Livro] no prazo".

5. Visões & Experiência do Usuário (UI/UX)

1. Visão Hoje (Command Center):
	• Lista de hábitos previstos para o dia com check-in em 1 clique (ou input rápido numérico).
	• Card "Lendo Agora" com barra de progresso, botão rápido + Atualizar Página e meta diária reversa.
	• Barra de progresso geral do dia (%) e atalhos de teclado (1-9 para marcar hábitos, N para novo).
2. Visão Semanal:
	• Matriz Hábitos x Dias da Semana (Seg–Dom) com navegação < Semana Anterior | Atual | Próxima >.
	• Indicador de aderência individual por hábito e aderência global da semana.
3. Visão Mensal:
	• Calendário mensal interativo com código de cores por intensidade de conclusão (0%, <50%, <100%, 100%).
	• Ao clicar em qualquer dia do mês, abre um drawer lateral mostrando os hábitos concluídos, notas do dia e páginas lidas naquela data.
4. Visão Anual (Year in Review):
	• Heatmap anual estilo GitHub (365 dias) filtrável por hábito específico ou visão geral.
	• Gráfico de barras mês a mês: Taxa de Consistência (%) vs. Páginas/Livros Lidos.
	• Cards de recordes: Maior Streak, Melhor Mês, Total de Livros Lidos, Total de Páginas Lidas e Média de Páginas/Dia.
5. Biblioteca Virtual:
	• Estante visual (Grid de capas + Lista detalhada) com filtros por status, gênero, formato e busca textual.
	• Importação Automática: Campo de busca integrado à Open Library API e Google Books API para preencher metadados e capa automaticamente pelo título ou ISBN.
	• Página interna do livro com linha do tempo das sessões de leitura, resenha em Markdown e banco de citações pesquisável.

6. Requisitos Não-Funcionais & Qualidade

• Backup & Portabilidade: Botão para exportar/importar todo o banco em JSON e CSV (para análise externa) e download direto do arquivo .sqlite.
• Tratamento de Datas: Todas as datas de calendário devem ser armazenadas como strings ISO YYYY-MM-DD no timezone local para evitar bugs de virada de dia às 21h (UTC-3).
• Estados Vazios & Loading: Skeletons nos gráficos e empty states acionáveis.

7. Roteiro de Execução Incremental (Sprints)

• Sprint 1 — Fundação & Banco: Setup Next.js + Drizzle + SQLite + Zod schemas + seeds realistas.
• Sprint 2 — Domínio Puro com TDD: Implementar e cobrir com testes unitários (Vitest) os motores de streak, pacing de leitura e sync biblioteca->hábitos antes de escrever componentes React.
• Sprint 3 — Rastreador de Hábitos (Dia, Semana, Mês, Ano): Construir CRUD de hábitos e as 4 visões temporais.
• Sprint 4 — Biblioteca Virtual & API Externa: CRUD de livros, busca por ISBN/título, sessões de leitura e citações.
• Sprint 5 — Integração, Backup & E2E: Conectar gatilho automático leitura->hábito, exportação JSON/SQLite e testes Playwright nos fluxos principais.
