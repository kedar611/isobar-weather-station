const path = require('path');
const express = require('express');

const requestLogger = require('./middleware/logger');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const pageRoutes = require('./routes/pages');
const stationRoutes = require('./routes/stations');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 3000;

// ---- View engine ----
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ---- Application-level middleware ----
app.use(requestLogger);                                   // custom logging middleware

// Make helpers available to every view, including errors from body parsing.
app.use((req, res, next) => {
  res.locals.currentPath = req.path;
  res.locals.msg = typeof req.query.msg === 'string' ? req.query.msg : null;
  next();
});

app.use(express.urlencoded({ extended: false }));         // parse HTML form bodies
app.use(express.json());                                  // parse JSON bodies
app.use(express.static(path.join(__dirname, 'public')));  // static file serving

// ---- Routes ----
app.use('/', pageRoutes);
app.use('/stations', stationRoutes);
app.use('/api', apiRoutes);

// ---- 404 + error handling (must be last) ----
app.use(notFound);
app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Weather Station System running on port ${PORT}`);
  });
}

module.exports = app;
