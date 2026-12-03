// conflito.qa.test.js
// Casos de borda da Parte A escritos pelo QA (além de tests/conflito.test.js).

const { test, beforeEach, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('os');
const path = require('path');

process.env.DB_PATH = path.join(os.tmpdir(), `conflito-qa-teste-${process.pid}.json`);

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

async function listarReservas() {
  return (await fetch(`${base}/reservas`)).json();
}

const manha = {
  salaId: 1,
  titulo: 'Planning',
  responsavel: 'Luiz',
  inicio: '2026-12-10T09:00',
  fim: '2026-12-10T10:00'
};

test('reserva recusada por conflito não é gravada na lista', async () => {
  await reservar(manha);
  const resposta = await reservar({ ...manha, titulo: 'Intrusa', inicio: '2026-12-10T09:30', fim: '2026-12-10T10:30' });
  assert.equal(resposta.status, 409);
  const reservas = await listarReservas();
  assert.equal(reservas.filter((r) => r.salaId === 1 && r.inicio.startsWith('2026-12-10')).length, 1);
  assert.ok(!reservas.some((r) => r.titulo === 'Intrusa'));
});

test('reserva de um minuto dentro de outra é recusada com 409', async () => {
  await reservar(manha);
  const resposta = await reservar({ ...manha, inicio: '2026-12-10T09:30', fim: '2026-12-10T09:31' });
  assert.equal(resposta.status, 409);
  assert.match((await resposta.json()).erro, /09:00 às 10:00/);
});

test('reserva que termina um minuto depois do início de outra é recusada', async () => {
  await reservar(manha);
  const resposta = await reservar({ ...manha, inicio: '2026-12-10T08:00', fim: '2026-12-10T09:01' });
  assert.equal(resposta.status, 409);
});

test('reserva antes e encostada na existente (08:00-09:00) é criada', async () => {
  await reservar(manha);
  const resposta = await reservar({ ...manha, inicio: '2026-12-10T08:00', fim: '2026-12-10T09:00' });
  assert.equal(resposta.status, 201);
});

test('sala inexistente devolve 404 e não 409, mesmo em horário ocupado', async () => {
  await reservar(manha);
  const resposta = await reservar({ ...manha, salaId: 999 });
  assert.equal(resposta.status, 404);
});

test('horário inválido (fim antes do início) devolve 400 e não 409', async () => {
  await reservar(manha);
  const resposta = await reservar({ ...manha, inicio: '2026-12-10T10:00', fim: '2026-12-10T09:00' });
  assert.equal(resposta.status, 400);
});

test('mensagem de conflito traz o texto exato da UX com o responsável da reserva existente', async () => {
  await reservar(manha);
  const resposta = await reservar({ ...manha, responsavel: 'Outra', inicio: '2026-12-10T09:30', fim: '2026-12-10T10:30' });
  assert.equal(resposta.status, 409);
  assert.equal(
    (await resposta.json()).erro,
    'Sala já reservada das 09:00 às 10:00 por Luiz. Escolha outro horário ou outra sala.'
  );
});

test('depois de liberar o horário com reserva em outro dia, a mesma sala aceita o horário livre', async () => {
  await reservar(manha);
  const resposta = await reservar({ ...manha, inicio: '2026-12-11T09:00', fim: '2026-12-11T10:00' });
  assert.equal(resposta.status, 201);
});
