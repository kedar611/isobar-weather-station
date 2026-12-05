const express = require('express');
const store = require('../data/store');
const { validateReading, validateStationMiddleware, STATUSES } = require('../middleware/validate');
const router = express.Router();

// Route-parameter middleware: loads the station once for every route containing :id
router.param('id', (req, res, next, id) => {
  const station = store.findStation(id);
  if (!station) {
    const err = new Error(`Station ${id} does not exist.`);
    err.status = 404;
    return next(err);
  }
  req.station = station;
  next();
});

const blankStation = { name: '', location: '', latitude: '', longitude: '', elevation: '', status: 'active' };

// GET /stations  (supports ?q=search&status=active query strings)
router.get('/', (req, res) => {
  const q = (req.query.q || '').toString().trim().toLowerCase();
  const status = (req.query.status || '').toString();
  let list = store.allStations();
  if (q) list = list.filter((s) => `${s.name} ${s.location}`.toLowerCase().includes(q));
  if (STATUSES.includes(status)) list = list.filter((s) => s.status === status);
  res.render('stations/list', {
    title: 'Stations',
    stations: list.map((s) => ({ ...s, latest: store.latestReading(s) })),
    q, status, statuses: STATUSES
  });
});

// GET /stations/new
router.get('/new', (req, res) => {
  res.render('stations/form', { title: 'Add Station', station: blankStation, errors: {}, statuses: STATUSES, isEdit: false });
});

// POST /stations
router.post('/',
  validateStationMiddleware('stations/form', () => 'Add Station'),
  (req, res) => {
    const s = store.addStation(req.validated);
    res.redirect(`/stations/${s.id}?msg=Station created successfully`);
  });

// GET /stations/:id
router.get('/:id', (req, res) => {
  const readings = store.readingsFor(req.station);
  const n = readings.length;
  const avg = (k) => (n ? (readings.reduce((a, r) => a + r[k], 0) / n).toFixed(1) : '—');
  res.render('stations/detail', {
    title: req.station.name, station: req.station, readings,
    summary: { count: n, avgTemp: avg('temperature'), avgHumidity: avg('humidity'), avgPressure: avg('pressure') }
  });
});

// GET /stations/:id/edit
router.get('/:id/edit', (req, res) => {
  res.render('stations/form', { title: 'Edit Station', station: req.station, errors: {}, statuses: STATUSES, isEdit: true });
});

// POST /stations/:id/edit
router.post('/:id/edit',
  validateStationMiddleware('stations/form', () => 'Edit Station'),
  (req, res) => {
    store.updateStation(req.station.id, req.validated);
    res.redirect(`/stations/${req.station.id}?msg=Station updated`);
  });

// POST /stations/:id/delete
router.post('/:id/delete', (req, res) => {
  store.deleteStation(req.station.id);
  res.redirect('/stations?msg=Station deleted');
});

// GET /stations/:id/readings/new
router.get('/:id/readings/new', (req, res) => {
  res.render('stations/reading-form', { title: 'Add Reading', station: req.station, reading: {}, errors: {} });
});

// POST /stations/:id/readings
router.post('/:id/readings', (req, res) => {
  const { errors, values } = validateReading(req.body, { localTimeOffset: '+05:30' });
  if (Object.keys(errors).length) {
    return res.status(400).render('stations/reading-form', {
      title: 'Add Reading', station: req.station, reading: req.body, errors
    });
  }
  store.addReading(req.station.id, values);
  res.redirect(`/stations/${req.station.id}?msg=Reading recorded`);
});

// POST /stations/:id/readings/:rid/delete
router.post('/:id/readings/:rid/delete', (req, res, next) => {
  if (!store.deleteReading(req.station.id, req.params.rid)) {
    const err = new Error('Reading not found.'); err.status = 404; return next(err);
  }
  res.redirect(`/stations/${req.station.id}?msg=Reading deleted`);
});

module.exports = router;
