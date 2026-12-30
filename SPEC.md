# SPEC — Self Evolution (aprovada em 2026-12-29)

## Objetivo

Um hub pessoal para acompanhar hábitos, leituras e planejamentos, instalável no celular e no PC.

## Usuário

Somente Pedro, em mais de um dispositivo.

## Restrições

- App web instalável como PWA.
- Funciona offline e sincroniza entre os dispositivos.
- Backend em C# e .NET.
- Frontend moderno, minimalista, sem atritos e interativo.
- Custo zero: somente serviços gratuitos.

## Escopo do MVP: hábitos

- Criar, editar e arquivar hábitos.
- Dois tipos de hábito: feito ou não feito (treino) e quantidade com meta (água em ml, sono em horas).
- Frequências: diária, dias específicos da semana e N vezes por semana.
- Registrar e corrigir o hábito de qualquer dia passado.
- Alimentação saudável é um hábito do tipo feito ou não feito.
- Visões de dia, semana, mês e ano.
- Sequência (streak) e percentual de cumprimento.
- Login de um único usuário, sem cadastro público.
- Exportar todos os hábitos e registros em JSON. A importação fica fora do MVP.

## Critérios de aceite

1. Registrar um hábito do dia exige no máximo um toque para o tipo feito ou não feito.
2. Sem internet, o app abre, mostra os dados já carregados e aceita registros.
3. Ao voltar a conexão, os registros feitos offline aparecem no outro dispositivo sem ação manual.
4. Sincronizar de novo não duplica registros.
5. Se o mesmo registro for alterado em dois dispositivos, vale a alteração mais recente.
6. As visões de semana, mês e ano são coerentes com os registros diários.
7. O app pode ser instalado no Android ou iPhone e no PC.
8. O arquivo JSON exportado contém todos os hábitos e registros, inclusive os arquivados.

## Fora do MVP

- Biblioteca: catálogo com progresso, sem leitura de arquivos dentro do app.
- Planejamento diário, semanal, mensal e anual.
- Notificações e lembretes.
- Outros usuários.
- App nativo em loja.
