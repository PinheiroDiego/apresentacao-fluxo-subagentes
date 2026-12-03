# Contrato — conflito de horário e agenda do dia

| Arquivo | Trecho | Dono | O outro |
|---|---|---|---|
| src/erros.js | `ErroConflito` (409) | dev-a | não toca |
| src/services/reservas.service.js | seção "Criação e validações" | dev-a | não toca |
| src/services/reservas.service.js | seção "Consultas" | dev-b | só chama |
| src/services/reservas.service.js | `module.exports` | dev-b (agenda) | EDITANDO/ok se precisar |
| src/routes/api.routes.js | rota `GET /salas/:id/agenda` | dev-b | não toca |
| public/app.js | bloco catch do submit (mensagem 409) | dev-a, só se a ux pedir | dev-b: só o sucesso do submit (recarregar agenda), com EDITANDO/ok |
| public/index.html, public/style.css | seção "Agenda do dia" | dev-b | EDITANDO/ok |

## Funções compartilhadas
- `reservasDaSalaNoDia(salaId, data)` → array novo de reservas da sala com `inicio.slice(0, 10) === data`, ordenado por início. Só consulta, não lança 404. Escrita por: dev-b (primeiro). dev-a usa no `validarConflito`.

## Arquivos só de um dev
- dev-a: tests/conflito.test.js
- dev-b: tests/agenda.test.js, public/agenda.js
