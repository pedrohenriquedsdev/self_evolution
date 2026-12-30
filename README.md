# Self Evolution

Hub pessoal de hábitos. Ver `SPEC.md`, `docs/PLAN.md` e `docs/TASKS.md`.

## Rodar localmente

```
docker compose up -d
dotnet run --project api/src
npm --prefix web install
npm --prefix web run dev
```

O app abre em http://localhost:5173 e a API em http://localhost:5080.

## Verificações

```
dotnet test
npm --prefix web test
npm --prefix web run typecheck
npm --prefix web run lint
npm --prefix web run build
```
