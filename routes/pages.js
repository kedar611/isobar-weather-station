const express = require('express');
const store = require('../data/store');
const router = express.Router();

// GET /  -> dashboard
router.get('/', (req, res) => {
  const stations = store.allStations().map((s) => ({ ...s, latest: store.latestReading(s) }));
  const withData = stations.filter((s) => s.latest);
  const avg = (key) => withData.length
    ? (withData.reduce((sum, s) => sum + s.latest[key], 0) / withData.length).toFixed(1) : '—';
  res.render('index', {
    title: 'Dashboard',
    stations,
    stats: {
      total: stations.length,
      active: stations.filter((s) => s.status === 'active').length,
      avgTemp: avg('temperature'),
      avgHumidity: avg('humidity')
    }
  });
});

// GET /about
router.get('/about', (req, res) => res.render('about', { title: 'About' }));

module.exports = router;
