# Decisões

## 2026-12-29

- **PWA** em vez de app nativo: um só código para celular e PC.
- **Custo zero:** Render (aplicação) e Neon (PostgreSQL).
- **Offline primeiro:** IndexedDB no cliente, sincronização com conflito resolvido pelo `updatedAt` mais recente.
- **Regras de hábitos no frontend:** precisam funcionar offline.
- **Vertical Slice** no backend em vez de Clean Architecture: o backend é pequeno e camadas extras ficariam quase vazias.
- **Exportação JSON** no MVP, sem importação.
