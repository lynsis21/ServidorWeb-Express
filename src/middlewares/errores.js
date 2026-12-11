'use strict';

// Error con código HTTP para lanzar desde las rutas.
class ErrorHttp extends Error {
  constructor(estado, mensaje) {
    super(mensaje);
    this.estado = estado;
  }
}

// Ruta que no existe (va después de todas las rutas).
function noEncontrado(req, res) {
  res.status(404).json({ error: 'Ruta no encontrada.' });
}

// Manejador central de errores. Express lo reconoce por tener 4 parámetros.
// eslint-disable-next-line no-unused-vars
function manejarErrores(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof ErrorHttp) {
    return res.status(err.estado).json({ error: err.message });
  }
  // Errores del lector de JSON de Express.
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'El cuerpo de la petición es demasiado grande.' });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo no es un JSON válido.' });
  }

  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor.' });
}

module.exports = { ErrorHttp, noEncontrado, manejarErrores };
