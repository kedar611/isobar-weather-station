// Server-side validation helpers. Each validator returns { errors, values }.
const STATUSES = ['active', 'inactive', 'maintenance'];

const str = (v) => (typeof v === 'string' ? v.trim() : '');
const isBlank = (v) => v == null || (typeof v === 'string' && v.trim() === '');

function numberInRange(raw, label, min, max, errors, key, required = true) {
  if (isBlank(raw)) {
    if (required) errors[key] = `${label} is required.`;
    return undefined;
  }
  const n = typeof raw === 'string' || typeof raw === 'number' ? Number(raw) : NaN;
  if (!Number.isFinite(n)) { errors[key] = `${label} must be a number.`; return undefined; }
  if (n < min || n > max) { errors[key] = `${label} must be between ${min} and ${max}.`; return undefined; }
  return n;
}

function validateStation(body = {}) {
  const errors = {};
  const name = str(body.name);
  const location = str(body.location);
  const status = isBlank(body.status) ? 'active' : str(body.status);

  if (!name) errors.name = 'Station name is required.';
  else if (name.length < 3 || name.length > 50) errors.name = 'Station name must be 3-50 characters.';
  else if (!/^[A-Za-z0-9 .,'\-_]+$/.test(name)) errors.name = 'Station name contains invalid characters.';

  if (!location) errors.location = 'Location is required.';
  else if (location.length < 2 || location.length > 80) errors.location = 'Location must be 2-80 characters.';

  const latitude = numberInRange(body.latitude, 'Latitude', -90, 90, errors, 'latitude');
  const longitude = numberInRange(body.longitude, 'Longitude', -180, 180, errors, 'longitude');
  const elevation = numberInRange(body.elevation, 'Elevation', -500, 9000, errors, 'elevation', false);

  if (!STATUSES.includes(status)) errors.status = 'Status must be active, inactive or maintenance.';

  return { errors, values: { name, location, latitude, longitude, elevation, status } };
}

function validateReading(body = {}, { localTimeOffset } = {}) {
  const errors = {};
  const temperature = numberInRange(body.temperature, 'Temperature (°C)', -90, 60, errors, 'temperature');
  const humidity = numberInRange(body.humidity, 'Humidity (%)', 0, 100, errors, 'humidity');
  const pressure = numberInRange(body.pressure, 'Pressure (hPa)', 870, 1085, errors, 'pressure');
  const windSpeed = numberInRange(body.windSpeed, 'Wind speed (km/h)', 0, 400, errors, 'windSpeed');
  const rainfall = numberInRange(body.rainfall, 'Rainfall (mm)', 0, 1000, errors, 'rainfall', false);

  let recordedAt = new Date();
  if (!isBlank(body.recordedAt)) {
    const rawTime = body.recordedAt;
    const isLocalTime = typeof rawTime === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?$/.test(rawTime);
    const timestamp = localTimeOffset && isLocalTime ? rawTime + localTimeOffset : rawTime;
    const d = new Date(typeof timestamp === 'string' ? timestamp : NaN);
    if (Number.isNaN(d.getTime())) errors.recordedAt = 'Recorded time is not a valid date.';
    else if (d.getTime() > Date.now() + 60 * 1000) errors.recordedAt = 'Recorded time cannot be in the future.';
    else recordedAt = d;
  }

  return {
    errors,
    values: { temperature, humidity, pressure, windSpeed, rainfall: rainfall ?? 0, recordedAt: recordedAt.toISOString() }
  };
}

// Route-level middleware factory: validates and either continues or re-renders the form.
function validateStationMiddleware(formView, titleFn) {
  return (req, res, next) => {
    const { errors, values } = validateStation(req.body);
    if (Object.keys(errors).length) {
      return res.status(400).render(formView, {
        title: titleFn(req), station: { ...req.body, id: req.params.id }, errors, statuses: STATUSES, isEdit: Boolean(req.params.id)
      });
    }
    req.validated = values;
    next();
  };
}

module.exports = { validateStation, validateReading, validateStationMiddleware, STATUSES };
