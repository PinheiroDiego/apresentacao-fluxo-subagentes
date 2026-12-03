# Evidências — Parte A (conflito de horário)
ANTES: main @ f51c2d8 (porta 3002) · DEPOIS: feat/conflito-e-agenda-de-salas @ ecf0669 (porta 3001)
Vídeo: não gravado (ffmpeg do Playwright não instalado; decisão do team-lead: só prints). PENDÊNCIA. Capturas feitas com script Playwright (playwright-core), pois o MCP não estava disponível.

| Passo | Antes | Depois | Resultado |
|---|---|---|---|
| Reservar Guaíba 04/12 09:30–10:30 | ![](../antes/a1-reserva-conflitante.png) | ![](depois/a1-reserva-conflitante.png) | formulário preenchido |
| Resultado | ![](../antes/a2-resultado.png) | ![](depois/a2-resultado.png) | antes: "Reserva criada!" (bug); depois: mensagem de erro em vermelho, campos preservados |
| Reservar 11:00–12:00 (livre) | n/a | ![](depois/a3-reserva-livre-criada.png) | criada normalmente |

Critérios: A1 OK · A2 OK · A3 OK (testes automatizados). Botão desabilitado durante o envio: OK (verificado com POST atrasado). Campos mantidos no erro: OK.
Texto conferido: "Sala já reservada das 09:00 às 10:00 por Ana. Escolha outro horário ou outra sala." (decisão da UX, vale sobre a spec).
Testes: npm test + tests/conflito.qa.test.js (8 casos de borda). Padrões: sem console.log/PENDENTE no diff; erro 409 via ErroConflito.
Problemas: nenhum. Resultado: APROVADA.
