// Tiny JSON-file data store (no external database needed for deployment).
const fs = require('fs');
const os = require('os');
const path = require('path');

const FILE = process.env.VERCEL
  ? path.join(os.tmpdir(), 'isobar-weather-station.json')
  : path.join(__dirname, 'db.json');

function seed() {
  const now = Date.now();
  const mk = (h, t, hu, p, w, r) => ({
    id: `r${Math.random().toString(36).slice(2, 9)}`,
    temperature: t, humidity: hu, pressure: p, windSpeed: w, rainfall: r,
    recordedAt: new Date(now - h * 3600 * 1000).toISOString()
  });
  return {
    nextStationId: 4,
    stations: [
      { id: 1, name: 'Pune Central', location: 'Shivajinagar, Pune', latitude: 18.5314, longitude: 73.8446, elevation: 560, status: 'active',
        readings: [mk(1, 29.4, 58, 1008, 12, 0), mk(5, 31.2, 52, 1007, 15, 0), mk(9, 26.8, 70, 1009, 9, 1.2)] },
      { id: 2, name: 'Mumbai Coastal', location: 'Colaba, Mumbai', latitude: 18.9067, longitude: 72.8147, elevation: 11, status: 'active',
        readings: [mk(2, 32.1, 74, 1005, 22, 0), mk(6, 30.5, 80, 1006, 25, 3.4)] },
      { id: 3, name: 'Mahabaleshwar Hill', location: 'Mahabaleshwar', latitude: 17.9237, longitude: 73.6586, elevation: 1353, status: 'maintenance',
        readings: [mk(12, 21.3, 88, 880, 18, 6.5)] }
    ]
  };
}

let db;
function load() {
  try { db = JSON.parse(fs.readFileSync(FILE, 'utf8')); }
  catch { db = seed(); save(); }
}
function save() {
  try { fs.writeFileSync(FILE, JSON.stringify(db, null, 2)); }
  catch (e) { console.warn('Could not persist data (continuing in memory):', e.message); }
}
load();

const sortReadings = (rs) => [...rs].sort((a, b) => new Date(b.recordedAt) - new Date(a.recordedAt));

module.exports = {
  allStations: () => db.stations,
  findStation: (id) => db.stations.find((s) => s.id === Number(id)),
  addStation(data) {
    const s = { id: db.nextStationId++, ...data, readings: [] };
    db.stations.push(s); save(); return s;
  },
  updateStation(id, data) {
    const s = this.findStation(id); if (!s) return null;
    Object.assign(s, data); save(); return s;
  },
  deleteStation(id) {
    const i = db.stations.findIndex((s) => s.id === Number(id));
    if (i === -1) return false;
    db.stations.splice(i, 1); save(); return true;
  },
  addReading(stationId, data) {
    const s = this.findStation(stationId); if (!s) return null;
    const r = { id: `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, ...data };
    s.readings.push(r); save(); return r;
  },
  deleteReading(stationId, readingId) {
    const s = this.findStation(stationId); if (!s) return false;
    const before = s.readings.length;
    s.readings = s.readings.filter((r) => r.id !== readingId);
    save(); return s.readings.length < before;
  },
  readingsFor: (s) => sortReadings(s.readings),
  latestReading: (s) => sortReadings(s.readings)[0] || null
};
