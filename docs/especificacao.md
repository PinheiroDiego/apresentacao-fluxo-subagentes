# Especificação — conflito de horário e agenda da sala

## 1. Objetivo
Impedir que a mesma sala seja reservada duas vezes em horários que se sobrepõem, e dar uma agenda do dia
por sala para a pessoa escolher um horário livre antes de reservar.

## 2. Partes independentes

### Parte A — bloquear conflito de horário (dev-a)
Entrega: `criarReserva` recusa reserva em sala ocupada. Toca: `src/services/reservas.service.js`, `src/erros.js`
(nova classe 409), `public/app.js` (mostrar a mensagem do erro), `tests/`.
Contrato: `POST /api/reservas` → `409` com `{ erro: "Sala já reservada das 09:00 às 10:00 por <responsável>. Escolha outro horário ou outra sala." }` (texto exato definido pela UX em `docs/decisoes.md`).

- **A1.** Dado a Sala Guaíba reservada das 09:00 às 10:00 em 10/12, quando alguém reserva a Guaíba das 09:30 às 10:30 em 10/12, então o sistema recusa com status 409 e a mensagem informa o horário ocupado e pede para escolher outro.
- **A2.** Dado a Sala Guaíba reservada das 09:00 às 10:00 em 10/12, quando alguém reserva a Guaíba das 10:00 às 11:00 no mesmo dia, então a reserva é criada (fim = início não é conflito).
- **A3.** Dado a Sala Guaíba reservada das 09:00 às 10:00 em 10/12, quando alguém reserva outra sala das 09:00 às 10:00 no mesmo dia, então a reserva é criada (conflito é só dentro da mesma sala).

### Parte B — agenda do dia da sala (dev-b)
Entrega: consulta da agenda de uma sala em uma data + tela para ver e escolher. Toca: `src/services/reservas.service.js`
(seção Consultas), `src/routes/api.routes.js`, `public/index.html`, `public/app.js`, `public/style.css`, `tests/`.
Contrato sugerido: `GET /api/salas/:id/agenda?data=AAAA-MM-DD` → `200` lista de reservas da sala naquele dia, ordenada por início
(`[{ id, salaId, titulo, responsavel, inicio, fim }]`); sala inexistente → `404`.

- **B1.** Dado a Sala Guaíba com reservas às 09:00–10:00 e 14:00–15:00 em 10/12, quando se consulta a agenda da Guaíba em 10/12, então vêm as duas reservas em ordem de horário.
- **B2.** Dado a Sala Guaíba sem reservas em 11/12 (ou só com reservas de outras salas/dias), quando se consulta a agenda em 11/12, então vem lista vazia com status 200 e a tela mostra "Nenhuma reserva nesta sala em DD/MM/AAAA. Está livre o dia todo." (texto da UX).
- **B3.** Dado que a pessoa escolheu sala e data no formulário, quando a agenda carrega, então ela vê os horários ocupados daquele dia antes de enviar a reserva.

## 3. Pontos de contato
- `src/services/reservas.service.js`: A mexe em "Criação e validações", B em "Consultas". Arquivo compartilhado: combinar `EDITANDO`/`LIBERADO`.
- Função de filtro "reservas da sala no dia" (`inicio.slice(0,10)`): A e B podem reaproveitar; quem escrever primeiro avisa.
- `public/app.js`: A (exibir erro 409) e B (agenda) editam.
- `tests/`: arquivos separados por parte para evitar colisão.

## 4. Dúvidas em aberto
1. **Reserva no passado** (data/hora anterior a agora): hoje é aceita. Opções: (a) manter aceita; (b) bloquear. Recomendo (a): não está no pedido; bloquear é outra regra.
2. **Reserva idêntica** (mesma sala, início e fim exatos): tratada como conflito pela regra de sobreposição (A1). Confirmar. Recomendo sim.
3. **Agenda sem `data` ou com data inválida**: opções: (a) 400 pedindo `AAAA-MM-DD`; (b) assumir hoje. Recomendo (a): sem inventar padrão e mensagem diz o que fazer.
4. **Agenda mostra só ocupados ou também faixas livres?** Recomendo só ocupados (mínimo; livre é o que sobra) — há horário de funcionamento? Não consta no contexto.
5. **Horário de funcionamento / duração mínima ou máxima**: não existem hoje. Recomendo não criar.
6. **Mensagem de conflito com mais de uma reserva sobreposta**: citar a primeira (por início). Recomendo.

## 5. Decisões já recebidas
- Reserva que termina exatamente quando outra começa NÃO é conflito (vinda do team-lead no pedido da tarefa; A2).
