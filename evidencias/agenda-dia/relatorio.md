# Evidências — Parte B (agenda do dia)
ANTES: main @ f51c2d8 (porta 3002) · DEPOIS: feat/conflito-e-agenda-de-salas @ ecf0669 (porta 3001)
Vídeo: não gravado (PENDÊNCIA, mesma razão da Parte A).

| Passo | Antes | Depois | Resultado |
|---|---|---|---|
| Escolher Guaíba e 04/12 | ![](../antes/b1-agenda.png) | ![](depois/b1-agenda.png) | antes: sem agenda; depois: 3 horários em ordem |
| Dia sem reservas (11/12) | n/a | ![](depois/b2-dia-livre.png) | "Nenhuma reserva nesta sala em 11/12/2026. Está livre o dia todo." |
| Reservar com título HTML e ver a agenda | n/a | ![](depois/b3-apos-reservar-html.png) | HTML aparece como texto, sem XSS; agenda recarrega |
| 360px | n/a | ![](depois/b4-360px.png) | ver observação |

Critérios: B1 OK · B2 OK · B3 OK (agenda acompanha sala/data do formulário).
Problemas:
1. API aceita data inexistente (2026-13-45, 2026-02-30) e devolve 200 [] em vez de 400 (decisão: data inválida → 400). Teste de regressão falhando: tests/agenda.qa.test.js.
2. (Corrigido em aae0c95) Rolagem horizontal da página em 360px: reteste scrollWidth = 360, sem rolagem da página; só a tabela rola, como decidido pela UX. Print atualizado em b4-360px.png.
Reteste 1: problema 1 corrigido (63e855e): 2026-13-45 e 2026-02-30 devolvem 400; 29/02 de ano bissexto continua 200; npm test 38/38; tela re-verificada. Resultado: APROVADA.
Reteste 2: aae0c95 (CSS 360px) confirmado na 3001; npm test 38/38; prints da B regravados. APROVADA.
