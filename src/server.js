'use strict';

const { crearApp } = require('./app');

const puerto = Number(process.env.PORT) || 3000;
const servidor = crearApp().listen(puerto, () => {
  console.log(`Servidor listo en http://localhost:${puerto}`);
  console.log('Para detenerlo presiona Ctrl + C.');
});

// Cierre ordenado: termina las peticiones en curso antes de salir.
function cerrar() {
  console.log('\nCerrando el servidor...');
  servidor.close(() => process.exit(0));
  servidor.closeIdleConnections();
  setTimeout(() => process.exit(1), 5000).unref();
}
process.on('SIGINT', cerrar);
process.on('SIGTERM', cerrar);
