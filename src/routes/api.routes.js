// api.routes.js
// Rotas HTTP da API. Só traduzem HTTP <-> service; regra de negócio fica nos services.

const express = require('express');
const salasService = require('../services/salas.service');
const reservasService = require('../services/reservas.service');

const router = express.Router();

// GET /api/salas → lista de salas
router.get('/salas', (req, res) => {
  res.json(salasService.listarSalas());
});

// GET /api/salas/:id/agenda?data=AAAA-MM-DD → reservas da sala naquele dia, por horário
router.get('/salas/:id/agenda', (req, res) => {
  res.json(reservasService.agendaDoDia(req.params.id, req.query.data));
});

// GET /api/reservas → todas as reservas
router.get('/reservas', (req, res) => {
  res.json(reservasService.listarReservas());
});

// POST /api/reservas → cria uma reserva
// Corpo: { salaId, titulo, responsavel, inicio: "AAAA-MM-DDTHH:MM", fim: "AAAA-MM-DDTHH:MM" }
router.post('/reservas', (req, res) => {
  const reserva = reservasService.criarReserva(req.body || {});
  res.status(201).json(reserva);
});

module.exports = router;
