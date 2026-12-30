# Plano técnico — MVP de hábitos (aprovado em 2026-12-29)

## Arquitetura

Um único serviço: a API .NET serve também os arquivos da PWA. Mesma origem, sem CORS.

A PWA lê e grava primeiro no banco local (IndexedDB). A sincronização com o servidor acontece em segundo plano.

Backend em Vertical Slice: um só projeto de API, organizado por funcionalidade, com Minimal APIs e EF Core direto, sem repository nem mediator.

## Stack

- **Backend:** .NET 10, ASP.NET Core Minimal APIs, EF Core, Npgsql, xUnit.
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Dexie (IndexedDB), vite-plugin-pwa, Vitest.
- **E2E:** Playwright.
- **Hospedagem:** Render (plano free, container Docker).
- **Banco:** Neon PostgreSQL (plano free). Local: PostgreSQL em Docker.

## Sincronização

- IDs (UUID) gerados no cliente, para que reenvios não dupliquem registros.
- Um registro por hábito e por data.
- `POST /api/sync`: o cliente envia suas alterações e recebe as alterações posteriores ao seu último cursor.
- Conflito: vale o `updatedAt` mais recente.
- Exclusões e arquivamentos são marcados, não apagados, para propagar entre dispositivos.

## Exportação

Download em JSON de todos os hábitos e registros, inclusive os arquivados.

## Autenticação

Um usuário. Senha com hash em variável de ambiente, sessão por cookie de longa duração. Sem cadastro.

## Regras de negócio

Streak, percentuais e períodos ficam em funções puras no frontend (`web/src/domain/`), pois precisam funcionar offline.
O backend cuida de validação, autenticação, persistência e conflitos.

## Estrutura

    api/src/        Features/ (Auth, Sync, Export), Data/
    api/tests/      testes xUnit
    web/src/        domain/, db/, sync/, features/, components/
    e2e/            Playwright
    Dockerfile
    docker-compose.yml

## Limitações do custo zero

- O Render free hiberna após 15 minutos sem tráfego e leva cerca de um minuto para acordar. O app abre do cache; só a sincronização atrasa.
- Os planos gratuitos podem mudar. Os limites vieram de fontes de terceiros e serão confirmados no painel antes do deploy.
