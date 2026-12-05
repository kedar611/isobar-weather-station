const express = require('express');
const store = require('../data/store');
const { validateStation, validateReading } = require('../middleware/validate');
const router = express.Router();

const notFound = (msg) => Object.assign(new Error(msg), { status: 404 });

router.get('/health', (req, res) => res.json({ status: 'ok', uptimeSeconds: Math.round(process.uptime()) }));

router.get('/stations', (req, res) => {
  res.json(store.allStations().map(({ readings, ...s }) => ({ ...s, readingCount: readings.length })));
});

router.get('/stations/:id', (req, res, next) => {
  const s = store.findStation(req.params.id);
  if (!s) return next(notFound('Station not found.'));
  res.json({ ...s, readings: store.readingsFor(s) });
});

router.post('/stations', (req, res) => {
  const { errors, values } = validateStation(req.body);
  if (Object.keys(errors).length) return res.status(400).json({ errors });
  res.status(201).json(store.addStation(values));
});

router.get('/stations/:id/readings', (req, res, next) => {
  const s = store.findStation(req.params.id);
  if (!s) return next(notFound('Station not found.'));
  res.json(store.readingsFor(s));
});

router.post('/stations/:id/readings', (req, res, next) => {
  const s = store.findStation(req.params.id);
  if (!s) return next(notFound('Station not found.'));
  const { errors, values } = validateReading(req.body);
  if (Object.keys(errors).length) return res.status(400).json({ errors });
  res.status(201).json(store.addReading(s.id, values));
});

module.exports = router;
