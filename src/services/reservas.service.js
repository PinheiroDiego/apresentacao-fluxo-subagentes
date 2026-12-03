// reservas.service.js
// Regras de negócio das reservas.
//
// ATENÇÃO (para a demo): este é o arquivo que a funcionalidade nova vai disputar.
// - Uma parte do time vai adicionar a validação de conflito de horário (seção "Criação e validações").
// - Outra parte vai adicionar a consulta de agenda do dia por sala (seção "Consultas").
// Hoje o sistema NÃO impede duas reservas no mesmo horário — esse é o "bug" que o pedido resolve.

const store = require('../store');
const { ErroConflito, ErroValidacao } = require('../erros');
const { buscarSala } = require('./salas.service');

// Formato aceito para início/fim: "AAAA-MM-DDTHH:MM" (horário local, sem fuso).
const FORMATO_DATA_HORA = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
// Formato aceito para a data da agenda: "AAAA-MM-DD".
const FORMATO_DATA = /^\d{4}-\d{2}-\d{2}$/;

// ─────────────────────────────────────────────
// Consultas
// ─────────────────────────────────────────────

// Lista todas as reservas, ordenadas pelo horário de início.
function listarReservas() {
  return store
    .ler()
    .reservas.slice()
    .sort((a, b) => a.inicio.localeCompare(b.inicio));
}

// Reservas de uma sala em um dia (data "AAAA-MM-DD"), ordenadas por início. Só consulta: não valida a sala.
function reservasDaSalaNoDia(salaId, data) {
  return store
    .ler()
    .reservas.filter((r) => r.salaId === Number(salaId) && r.inicio.slice(0, 10) === data)
    .sort((a, b) => a.inicio.localeCompare(b.inicio));
}

// Diz se o texto é um dia real do calendário (rejeita 2026-13-45 e 2026-02-30).
// Usa UTC só para ida e volta da data, não para comparar horários.
function ehDataValida(data) {
  if (!FORMATO_DATA.test(data || '')) return false;
  const [ano, mes, dia] = data.split('-').map(Number);
  const conferida = new Date(Date.UTC(ano, mes - 1, dia));
  return conferida.toISOString().slice(0, 10) === data;
}

// Agenda do dia de uma sala: 404 se a sala não existe, 400 se a data não é um AAAA-MM-DD real.
// Regra: ver docs/especificacao.md, Parte B, critérios 1 e 2.
function agendaDoDia(salaId, data) {
  buscarSala(salaId);
  if (!ehDataValida(data)) {
    throw new ErroValidacao('Informe a data no formato AAAA-MM-DD.');
  }
  return reservasDaSalaNoDia(salaId, data);
}

// ─────────────────────────────────────────────
// Criação e validações
// ─────────────────────────────────────────────

// Valida os campos básicos de uma nova reserva.
// Conflito com outras reservas é checado à parte, em validarConflito.
function validarDadosBasicos({ salaId, titulo, responsavel, inicio, fim }) {
  if (!salaId) throw new ErroValidacao('Informe a sala.');
  if (!titulo || !titulo.trim()) throw new ErroValidacao('Informe o título da reunião.');
  if (!responsavel || !responsavel.trim()) throw new ErroValidacao('Informe o responsável.');

  if (!FORMATO_DATA_HORA.test(inicio || '') || !FORMATO_DATA_HORA.test(fim || '')) {
    throw new ErroValidacao('Início e fim devem estar no formato AAAA-MM-DDTHH:MM.');
  }
  if (inicio.slice(0, 10) !== fim.slice(0, 10)) {
    throw new ErroValidacao('A reserva deve começar e terminar no mesmo dia.');
  }
  if (fim <= inicio) {
    throw new ErroValidacao('O horário de fim deve ser depois do início.');
  }
}

// Recusa (409) a reserva que se sobrepõe a outra da mesma sala no mesmo dia.
// Regra: ver docs/especificacao.md, Parte A, critérios 1 a 3. Fim = início não é conflito.
function validarConflito({ salaId, inicio, fim }) {
  const ocupada = reservasDaSalaNoDia(salaId, inicio.slice(0, 10)).find(
    (existente) => existente.inicio < fim && existente.fim > inicio
  );
  if (!ocupada) return;
  throw new ErroConflito(
    `Sala já reservada das ${ocupada.inicio.slice(11)} às ${ocupada.fim.slice(11)} por ${ocupada.responsavel}. Escolha outro horário ou outra sala.`
  );
}

// Cria uma reserva e devolve o registro salvo.
function criarReserva(dados) {
  validarDadosBasicos(dados);
  const sala = buscarSala(dados.salaId); // lança 404 se a sala não existe
  validarConflito({ salaId: sala.id, inicio: dados.inicio, fim: dados.fim });

  const db = store.ler();
  const proximoId = db.reservas.reduce((max, r) => Math.max(max, r.id), 0) + 1;

  const reserva = {
    id: proximoId,
    salaId: sala.id,
    titulo: dados.titulo.trim(),
    responsavel: dados.responsavel.trim(),
    inicio: dados.inicio,
    fim: dados.fim
  };

  db.reservas.push(reserva);
  store.salvar(db);
  return reserva;
}

module.exports = { agendaDoDia, criarReserva, listarReservas, reservasDaSalaNoDia };
