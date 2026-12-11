# Servidor Web con Express

API REST y sitio web hechos con **Node.js y Express**.

Incluye validación de datos, cabeceras de seguridad, límite de peticiones y pruebas automáticas.

## Qué demuestra

- **API REST** completa (crear, leer, actualizar y borrar) con rutas organizadas en módulos.
- **Middlewares** de Express: registro de peticiones, seguridad, lectura de JSON y manejo central de errores.
- **Validación** de los datos con Zod: nunca se confía en lo que envía el cliente.
- **Seguridad**: cabeceras con Helmet, límite de peticiones por IP (error 429), límite de tamaño del cuerpo (error 413) y protección contra _path traversal_.
- **Pruebas automáticas** con `node:test` y Supertest.
- Cierre ordenado del servidor con `Ctrl + C`.

## Librerías

| Librería | Para qué se usa |
|----------|-----------------|
| express | Servidor, rutas y middlewares |
| helmet | Cabeceras de seguridad |
| morgan | Registro de cada petición |
| express-rate-limit | Límite de peticiones por IP |
| zod | Validación de datos |
| supertest | Pruebas de la API (solo desarrollo) |

## Cómo ejecutarlo

Necesitas [Node.js](https://nodejs.org) versión 20 o superior.

```bash
npm install
npm start
```

Abre <http://localhost:3000> en el navegador.

Para usar otro puerto:

```bash
# Windows (PowerShell)
$env:PORT=8080; npm start

# Linux / macOS
PORT=8080 npm start
```

Para ejecutar las pruebas:

```bash
npm test
```

## Rutas de la API

| Método | Ruta | Qué hace |
|--------|------|----------|
| GET | `/api/salud` | Estado del servidor |
| GET | `/api/eco?texto=hola` | Devuelve el texto recibido |
| GET | `/api/notas` | Lista las notas (`?buscar=palabra` para filtrar) |
| GET | `/api/notas/:id` | Devuelve una nota |
| POST | `/api/notas` | Crea una nota |
| PUT | `/api/notas/:id` | Actualiza una nota |
| DELETE | `/api/notas/:id` | Borra una nota |

Ejemplo:

```bash
curl -X POST http://localhost:3000/api/notas \
  -H "Content-Type: application/json" \
  -d '{"titulo":"Estudiar Express","texto":"Repasar los middlewares"}'
```

Reglas: el título es obligatorio (hasta 100 caracteres) y el texto puede tener hasta 2000.

Las notas se guardan en memoria y se pierden al reiniciar el servidor.

## Códigos de estado

| Código | Cuándo |
|--------|--------|
| 200 / 201 / 204 | Éxito, creado, borrado sin contenido |
| 400 | JSON inválido o datos incorrectos |
| 404 | Ruta o recurso inexistente |
| 413 | Cuerpo demasiado grande |
| 429 | Demasiadas peticiones |
| 500 | Error interno |

## Estructura

```
ServidorWeb-Express/
├── src/
│   ├── server.js            # Arranque y cierre ordenado
│   ├── app.js               # Configuración de Express y middlewares
│   ├── rutas/
│   │   └── notas.js         # API REST de notas con validación
│   └── middlewares/
│       └── errores.js       # Manejo central de errores
├── public/                  # Página web (HTML, CSS, JS)
├── tests/                   # Pruebas automáticas
└── package.json
```

## Tecnologías

Node.js · JavaScript · Express · REST · Zod · Helmet · `node:test`
