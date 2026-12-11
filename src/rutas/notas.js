'use strict';

const { Router } = require('express');
const { z } = require('zod');
const { ErrorHttp } = require('../middlewares/errores');

// Esquemas de validación con Zod: definen qué datos se aceptan.
const esquemaNota = z.object({
  titulo: z.string({ error: 'El título es obligatorio.' }).trim().min(1, 'El título es obligatorio.').max(100, 'El título puede tener hasta 100 caracteres.'),
  texto: z.string().max(2000, 'El texto puede tener hasta 2000 caracteres.').default(''),
});

const esquemaId = z.coerce.number().int().positive();

function validar(esquema, datos) {
  const resultado = esquema.safeParse(datos);
  if (!resultado.success) {
    throw new ErrorHttp(400, resultado.error.issues[0].message);
  }
  return resultado.data;
}

function crearRutasNotas() {
  const notas = new Map();
  let siguienteId = 1;
  const router = Router();

  const leerId = (valor) => {
    const id = esquemaId.safeParse(valor);
    if (!id.success) throw new ErrorHttp(400, 'El id debe ser un número entero positivo.');
    return id.data;
  };

  const buscarNota = (id) => {
    const nota = notas.get(id);
    if (!nota) throw new ErrorHttp(404, 'La nota no existe.');
    return nota;
  };

  router.get('/', (req, res) => {
    const buscar = typeof req.query.buscar === 'string' ? req.query.buscar.toLowerCase() : '';
    const todas = [...notas.values()];
    res.json(
      buscar
        ? todas.filter((n) => n.titulo.toLowerCase().includes(buscar) || n.texto.toLowerCase().includes(buscar))
        : todas
    );
  });

  router.get('/:id', (req, res) => {
    res.json(buscarNota(leerId(req.params.id)));
  });

  router.post('/', (req, res) => {
    const datos = validar(esquemaNota, req.body);
    const nota = { id: siguienteId++, ...datos, creada: new Date().toISOString() };
    notas.set(nota.id, nota);
    res.status(201).location(`/api/notas/${nota.id}`).json(nota);
  });

  router.put('/:id', (req, res) => {
    const nota = buscarNota(leerId(req.params.id));
    Object.assign(nota, validar(esquemaNota, req.body));
    res.json(nota);
  });

  router.delete('/:id', (req, res) => {
    const id = leerId(req.params.id);
    buscarNota(id);
    notas.delete(id);
    res.status(204).end();
  });

  return router;
}

module.exports = { crearRutasNotas };
