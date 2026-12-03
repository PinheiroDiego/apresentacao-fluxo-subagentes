// conflito.test.js
// Parte A: bloqueio de reserva em horário ocupado (docs/especificacao.md).

const { test, beforeEach, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('os');
const path = require('path');

// O banco precisa apontar para o arquivo temporário ANTES de carregar o app.
process.env.DB_PATH = path.join(os.tmpdir(), `conflito-teste-${process.pid}.json`);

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

function reservar(dados) {
  return fetch(`${base}/reservas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados)
  });
}

const reservaExistente = {
  salaId: 1,
  titulo: 'Planning',
  responsavel: 'Luiz',
  inicio: '2026-12-10T09:00',
  fim: '2026-12-10T10:00'
};

const MENSAGEM_CONFLITO =
  'Sala já reservada das 09:00 às 10:00 por Luiz. Escolha outro horário ou outra sala.';

async function listarReservas() {
  return (await fetch(`${base}/reservas`)).json();
}

test('[Parte A, critério 1] dado sala ocupada 09:00-10:00 quando reserva 09:30-10:30 então 409 com horário e responsável', async () => {
  await reservar(reservaExistente);
  const resposta = await reservar({ ...reservaExistente, titulo: 'Outra', responsavel: 'Ana', inicio: '2026-12-10T09:30', fim: '2026-12-10T10:30' });
  const corpo = await resposta.json();
  assert.equal(resposta.status, 409);
  assert.equal(corpo.erro, MENSAGEM_CONFLITO);
  assert.equal((await listarReservas()).length, 1);
});

test('[Parte A, critério 1] bloqueia reserva que termina no meio de outra', async () => {
  await reservar(reservaExistente);
  const resposta = await reservar({ ...reservaExistente, inicio: '2026-12-10T08:30', fim: '2026-12-10T09:30' });
  assert.equal(resposta.status, 409);
});

test('[Parte A, critério 1] bloqueia reserva que contém outra', async () => {
  await reservar(reservaExistente);
  const resposta = await reservar({ ...reservaExistente, inicio: '2026-12-10T08:00', fim: '2026-12-10T11:00' });
  assert.equal(resposta.status, 409);
});

test('[Parte A, critério 1] bloqueia reserva contida em outra', async () => {
  await reservar(reservaExistente);
  const resposta = await reservar({ ...reservaExistente, inicio: '2026-12-10T09:15', fim: '2026-12-10T09:45' });
  assert.equal(resposta.status, 409);
});

test('[Parte A, critério 1] bloqueia reserva com mesmo início e fim', async () => {
  await reservar(reservaExistente);
  const resposta = await reservar(reservaExistente);
  assert.equal(resposta.status, 409);
});

test('[Parte A, critério 1] com várias sobreposições a mensagem cita a primeira por início', async () => {
  await reservar({ ...reservaExistente, titulo: 'B', responsavel: 'Bia', inicio: '2026-12-10T11:00', fim: '2026-12-10T12:00' });
  await reservar(reservaExistente);
  const resposta = await reservar({ ...reservaExistente, responsavel: 'Caio', inicio: '2026-12-10T09:30', fim: '2026-12-10T11:30' });
  const corpo = await resposta.json();
  assert.equal(resposta.status, 409);
  assert.equal(corpo.erro, MENSAGEM_CONFLITO);
});

test('[Parte A, critério 2] dado sala ocupada 09:00-10:00 quando reserva 10:00-11:00 então é criada', async () => {
  await reservar(reservaExistente);
  const resposta = await reservar({ ...reservaExistente, inicio: '2026-12-10T10:00', fim: '2026-12-10T11:00' });
  assert.equal(resposta.status, 201);
});

test('[Parte A, critério 2] reserva que termina quando outra começa é criada', async () => {
  await reservar(reservaExistente);
  const resposta = await reservar({ ...reservaExistente, inicio: '2026-12-10T08:00', fim: '2026-12-10T09:00' });
  assert.equal(resposta.status, 201);
});

test('[Parte A, critério 3] dado sala 1 ocupada quando reserva a sala 2 no mesmo horário então é criada', async () => {
  await reservar(reservaExistente);
  const resposta = await reservar({ ...reservaExistente, salaId: 2 });
  assert.equal(resposta.status, 201);
});

test('[Parte A, critério 3] mesmo horário em outro dia na mesma sala é criado', async () => {
  await reservar(reservaExistente);
  const resposta = await reservar({ ...reservaExistente, inicio: '2026-12-11T09:00', fim: '2026-12-11T10:00' });
  assert.equal(resposta.status, 201);
});
