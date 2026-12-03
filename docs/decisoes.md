# Registro de decisões

Uma linha por decisão. Formato: `- [quem] decisão — motivo`

- [analista] Reserva que termina exatamente quando outra começa não é conflito (conflito = inicioNovo < fimExistente e fimNovo > inicioExistente, na mesma sala) — orientação do team-lead; evita bloquear reservas consecutivas.
- [team-lead] Reserva no passado continua aceita — bloquear passado é outra regra, fora do pedido.
- [team-lead] Reserva com mesmo início e fim de outra na mesma sala é conflito — é a sobreposição total.
- [team-lead] Agenda sem data ou com data inválida devolve 400 pedindo `AAAA-MM-DD` — não assumir "hoje" em silêncio.
- [team-lead] Agenda mostra só os horários ocupados — o livre se lê pelas lacunas; mínimo que cumpre o pedido.
- [team-lead] Sem horário de funcionamento nem duração mínima/máxima — fora do pedido.
- [team-lead] Com várias sobreposições, a mensagem cita a primeira por horário de início — mensagem curta e previsível.
- [analista] Textos de tela (mensagem 409 e agenda vazia) valem os da UX; os da spec eram só sugestão e foram alinhados — texto de interface é decisão da UX, não regra de negócio.
- [ux] Conflito de horário: texto exato `Sala já reservada das HH:MM às HH:MM por <responsável>. Escolha outro horário ou outra sala.` em `#mensagem` com classe `erro`, abaixo do botão — diz o que fazer e mostra quem tem a sala, para encerrar a briga.
- [ux] Ao dar erro de conflito, os campos do formulário NÃO são limpos — a pessoa só troca o horário. Só limpa no sucesso.
- [ux] Botão "Reservar" fica desabilitado durante o envio — evita duas reservas por clique duplo.
- [ux] Agenda do dia fica numa seção própria "Agenda do dia", entre "Salas" e "Nova reserva": `label` Sala (select) + `label` Data (input date, padrão hoje). Troca de sala ou data recarrega a lista, sem botão extra.
- [ux] Agenda lista só os ocupados, em ordem de início, no formato `HH:MM–HH:MM` · título · responsável. Texto de apoio abaixo da lista: "Horários que não aparecem aqui estão livres."
- [ux] Estados da agenda: carregando `Carregando agenda…`; vazio `Nenhuma reserva nesta sala em DD/MM/AAAA. Está livre o dia todo.`; erro `Não foi possível carregar a agenda. Tente de novo.` (classe `erro`).
- [ux] Em 360px, a linha Data/Início/Fim vira uma coluna (abaixo de 480px) e a tabela de reservas rola na horizontal, sem cortar o texto.
- [ux] Depois de criar uma reserva, a agenda do dia recarrega junto com a lista de reservas.
- [team-lead] ANTES na porta 3002 e DEPOIS na 3001 — a 3000 está presa pelo Docker/WSL da máquina; não derrubar processos de fora do projeto.
- [team-lead] Textos de tela da ux (acima) substituem os da spec (mensagem 409 e agenda vazia) — texto de interface é decisão da ux (rule de frontend).
- [ux] Classes novas: `horario-ocupado` (borda esquerda em `--erro`), `horario-livre` não é usada nesta versão. Cores só via `:root`.

