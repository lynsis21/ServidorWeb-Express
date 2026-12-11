'use strict';

const path = require('node:path');
const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const { rateLimit } = require('express-rate-limit');
const { crearRutasNotas } = require('./rutas/notas');
const { noEncontrado, manejarErrores } = require('./middlewares/errores');

const INICIO = Date.now();

// Crea la aplicación Express. No la pone a escuchar: eso lo hace server.js,
// así las pruebas pueden usarla sin abrir un puerto.
function crearApp({ log = true, limitePeticiones = 100 } = {}) {
  const app = express();

  app.disable('x-powered-by');
  // Cabeceras de seguridad (CSP, nosniff, etc.).
  // upgradeInsecureRequests se desactiva para poder probar en http://localhost.
  app.use(
    helmet({
      contentSecurityPolicy: { directives: { ...helmet.contentSecurityPolicy.getDefaultDirectives(), 'upgrade-insecure-requests': null } },
    })
  );
  if (log) app.use(morgan('dev')); // Una línea de registro por petición
  app.use(express.json({ limit: '100kb' }));

  // Límite de peticiones por IP para la API (protege contra abuso).
  app.use(
    '/api',
    rateLimit({
      windowMs: 60_000,
      limit: limitePeticiones,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      message: { error: 'Demasiadas peticiones. Intenta de nuevo en un minuto.' },
    })
  );

  app.get('/api/salud', (req, res) => {
    res.json({
      estado: 'ok',
      segundosActivo: Math.round((Date.now() - INICIO) / 1000),
      node: process.version,
    });
  });

  app.get('/api/eco', (req, res) => {
    res.json({ texto: typeof req.query.texto === 'string' ? req.query.texto : '' });
  });

  app.use('/api/notas', crearRutasNotas());

  // Archivos estáticos (express.static ya bloquea el path traversal).
  app.use(express.static(path.join(__dirname, '..', 'public')));

  app.use(noEncontrado);
  app.use(manejarErrores);
  return app;
}

module.exports = { crearApp };
