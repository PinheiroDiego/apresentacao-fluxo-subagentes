// agenda.test.js
// Testes da agenda do dia de cada sala (Parte B da especificação).

const { test, beforeEach, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('os');
const path = require('path');

// O banco precisa apontar para o arquivo temporário ANTES de carregar o app.
process.env.DB_PATH = path.join(os.tmpdir(), `agenda-teste-${process.pid}.json`);

const app = require('../src/server');
const store = require('../src/store');

let servidor;
let base;

before(async () => {
  servidor = app.listen(0);
  await new Promise((resolve) => servidor.once('listening', resolve));
  base = `http://127.0.0.1:${servidor.address().port}/api`;
});

after(() => servidor.close());

beforeEach(() => store.resetar());

// Grava reservas direto no banco: a agenda não depende da regra de conflito.
function gravarReservas(reservas) {
  const db = store.ler();
  reservas.forEach((reserva, indice) => {
    db.reservas.push({ id: indice + 1, titulo: 'Reunião', responsavel: 'Ana', ...reserva });
  });
  store.salvar(db);
}

async function consultarAgenda(salaId, data) {
  const consulta = data === undefined ? '' : `?data=${data}`;
  const resposta = await fetch(`${base}/salas/${salaId}/agenda${consulta}`);
  return { status: resposta.status, corpo: await resposta.json() };
}

test('[Parte B, critério 1] dado duas reservas da Guaíba em 10/12 quando consulta a agenda então vêm em ordem de horário', async () => {
  gravarReservas([
    { salaId: 1, inicio: '2026-12-10T14:00', fim: '2026-12-10T15:00', titulo: 'Tarde' },
    { salaId: 1, inicio: '2026-12-10T09:00', fim: '2026-12-10T10:00', titulo: 'Manhã' }
  ]);

  const { status, corpo } = await consultarAgenda(1, '2026-12-10');

  assert.equal(status, 200);
  assert.deepEqual(
    corpo.map((reserva) => reserva.titulo),
    ['Manhã', 'Tarde']
  );
});

test('[Parte B, critério 2] dado sala sem reservas em 11/12 quando consulta a agenda então vem lista vazia com 200', async () => {
  const { status, corpo } = await consultarAgenda(1, '2026-12-11');

  assert.equal(status, 200);
  assert.deepEqual(corpo, []);
});

test('[Parte B, critério 2] dado reservas só de outra sala e de outro dia quando consulta a Guaíba então vem lista vazia', async () => {
  gravarReservas([
    { salaId: 2, inicio: '2026-12-11T09:00', fim: '2026-12-11T10:00' },
    { salaId: 1, inicio: '2026-12-10T09:00', fim: '2026-12-10T10:00' }
  ]);

  const { status, corpo } = await consultarAgenda(1, '2026-12-11');

  assert.equal(status, 200);
  assert.deepEqual(corpo, []);
});

test('[Parte B, critério 1] a agenda traz só as reservas da sala consultada no dia consultado', async () => {
  gravarReservas([
    { salaId: 1, inicio: '2026-12-10T09:00', fim: '2026-12-10T10:00', titulo: 'Da Guaíba' },
    { salaId: 2, inicio: '2026-12-10T09:00', fim: '2026-12-10T10:00', titulo: 'Dos Sinos' },
    { salaId: 1, inicio: '2026-12-11T09:00', fim: '2026-12-11T10:00', titulo: 'Outro dia' }
  ]);

  const { corpo } = await consultarAgenda(1, '2026-12-10');

  assert.deepEqual(
    corpo.map((reserva) => reserva.titulo),
    ['Da Guaíba']
  );
});

test('agenda sem data devolve 400 pedindo o formato AAAA-MM-DD', async () => {
  const { status, corpo } = await consultarAgenda(1);

  assert.equal(status, 400);
  assert.match(corpo.erro, /AAAA-MM-DD/);
});

test('agenda com data inválida devolve 400 pedindo o formato AAAA-MM-DD', async () => {
  const { status, corpo } = await consultarAgenda(1, '10-12-2026');

  assert.equal(status, 400);
  assert.match(corpo.erro, /AAAA-MM-DD/);
});

test('agenda de sala inexistente devolve 404', async () => {
  const { status, corpo } = await consultarAgenda(99, '2026-12-10');

  assert.equal(status, 404);
  assert.match(corpo.erro, /não encontrada/);
});

test('agenda com data que não existe no calendário devolve 400 pedindo o formato AAAA-MM-DD', async () => {
  const { status, corpo } = await consultarAgenda(1, '2026-02-30');

  assert.equal(status, 400);
  assert.match(corpo.erro, /AAAA-MM-DD/);
});
