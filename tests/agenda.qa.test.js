// agenda.qa.test.js
// Casos de borda da Parte B escritos pelo QA (além de tests/agenda.test.js).

const { test, beforeEach, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('os');
const path = require('path');

process.env.DB_PATH = path.join(os.tmpdir(), `agenda-qa-teste-${process.pid}.json`);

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

const consultar = (salaId, data) => fetch(`${base}/salas/${salaId}/agenda${data === undefined ? '' : `?data=${data}`}`);

const reservaDaGuaiba = { salaId: 1, titulo: 'Planning', responsavel: 'Luiz', inicio: '2026-12-10T09:00', fim: '2026-12-10T10:00' };

test('[Parte B, critério 2] agenda de sala só com reservas de outro dia e de outra sala vem vazia com 200', async () => {
  await reservar(reservaDaGuaiba);
  await reservar({ ...reservaDaGuaiba, salaId: 2 });
  const resposta = await consultar(1, '2026-12-11');
  assert.equal(resposta.status, 200);
  assert.deepEqual(await resposta.json(), []);
});

test('agenda não mistura reservas de outra sala no mesmo dia', async () => {
  await reservar(reservaDaGuaiba);
  await reservar({ ...reservaDaGuaiba, salaId: 2, titulo: 'Outra sala' });
  const lista = await (await consultar(1, '2026-12-10')).json();
  assert.equal(lista.length, 1);
  assert.equal(lista[0].titulo, 'Planning');
});

test('data em formato errado (DD/MM/AAAA) devolve 400 pedindo AAAA-MM-DD', async () => {
  const resposta = await consultar(1, '10/12/2026');
  assert.equal(resposta.status, 400);
  assert.match((await resposta.json()).erro, /AAAA-MM-DD/);
});

test('[regressão] data inexistente no calendário (2026-13-45) devolve 400 e não lista vazia', async () => {
  const resposta = await consultar(1, '2026-13-45');
  assert.equal(resposta.status, 400);
  assert.match((await resposta.json()).erro, /AAAA-MM-DD/);
});

test('[regressão] dia inexistente (2026-02-30) devolve 400', async () => {
  const resposta = await consultar(1, '2026-02-30');
  assert.equal(resposta.status, 400);
});

test('sala inexistente devolve 404 com mensagem, mesmo sem data', async () => {
  const resposta = await consultar(999, '2026-12-10');
  assert.equal(resposta.status, 404);
  assert.match((await resposta.json()).erro, /999/);
});
