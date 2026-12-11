'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { crearApp } = require('../src/app');

// supertest llama a la app directamente, sin abrir un puerto fijo.
const nuevaApp = (opciones) => request(crearApp({ log: false, ...opciones }));

test('GET /api/salud responde ok', async () => {
  const r = await nuevaApp().get('/api/salud');
  assert.equal(r.status, 200);
  assert.equal(r.body.estado, 'ok');
});

test('incluye cabeceras de seguridad y oculta X-Powered-By', async () => {
  const r = await nuevaApp().get('/api/salud');
  assert.equal(r.headers['x-content-type-options'], 'nosniff');
  assert.ok(r.headers['content-security-policy']);
  assert.equal(r.headers['x-powered-by'], undefined);
});

test('GET /api/eco devuelve el parámetro', async () => {
  const r = await nuevaApp().get('/api/eco').query({ texto: 'hola mundo' });
  assert.equal(r.body.texto, 'hola mundo');
});

test('ruta inexistente responde 404 en JSON', async () => {
  const r = await nuevaApp().get('/api/no-existe');
  assert.equal(r.status, 404);
  assert.ok(r.body.error);
});

test('sirve la página principal', async () => {
  const r = await nuevaApp().get('/');
  assert.equal(r.status, 200);
  assert.match(r.headers['content-type'], /text\/html/);
  assert.match(r.text, /Servidor/);
});

test('bloquea el path traversal', async () => {
  const app = crearApp({ log: false });
  for (const ruta of ['/..%2fpackage.json', '/%2e%2e%2fpackage.json', '/..%2f..%2fetc/passwd']) {
    const r = await request(app).get(ruta);
    assert.ok([400, 403, 404].includes(r.status), `${ruta} respondió ${r.status}`);
    assert.doesNotMatch(r.text, /servidor-web-express/);
  }
});

test('CRUD de notas', async () => {
  const app = crearApp({ log: false });

  assert.deepEqual((await request(app).get('/api/notas')).body, []);

  const creada = await request(app).post('/api/notas').send({ titulo: 'Estudiar Express', texto: 'Middlewares' });
  assert.equal(creada.status, 201);
  const id = creada.body.id;
  assert.equal(creada.headers.location, `/api/notas/${id}`);

  assert.equal((await request(app).get(`/api/notas/${id}`)).body.titulo, 'Estudiar Express');

  const editada = await request(app).put(`/api/notas/${id}`).send({ titulo: 'Estudiar Zod' });
  assert.equal(editada.body.titulo, 'Estudiar Zod');
  assert.equal(editada.body.texto, '');

  assert.equal((await request(app).get('/api/notas').query({ buscar: 'ZOD' })).body.length, 1);

  assert.equal((await request(app).delete(`/api/notas/${id}`)).status, 204);
  assert.equal((await request(app).get(`/api/notas/${id}`)).status, 404);
});

test('valida los datos con Zod', async () => {
  const app = crearApp({ log: false });
  assert.equal((await request(app).post('/api/notas').send({ texto: 'sin título' })).status, 400);
  assert.equal((await request(app).post('/api/notas').send({ titulo: '   ' })).status, 400);
  assert.equal((await request(app).post('/api/notas').send({ titulo: 'a'.repeat(101) })).status, 400);
  assert.equal((await request(app).post('/api/notas').send({ titulo: 'x', texto: 5 })).status, 400);
  assert.equal((await request(app).get('/api/notas/abc')).status, 400);
  assert.equal((await request(app).get('/api/notas/-3')).status, 400);
});

test('rechaza JSON mal formado con 400', async () => {
  const r = await nuevaApp().post('/api/notas').set('Content-Type', 'application/json').send('{titulo: mal');
  assert.equal(r.status, 400);
});

test('rechaza cuerpos grandes con 413', async () => {
  const r = await nuevaApp().post('/api/notas').send({ titulo: 'x', texto: 'a'.repeat(200_000) });
  assert.equal(r.status, 413);
});

test('limita las peticiones por minuto con 429', async () => {
  const app = crearApp({ log: false, limitePeticiones: 3 });
  const estados = [];
  for (let i = 0; i < 5; i++) estados.push((await request(app).get('/api/salud')).status);
  assert.deepEqual(estados, [200, 200, 200, 429, 429]);
});
