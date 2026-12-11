'use strict';

const estado = document.getElementById('estado');
const lista = document.getElementById('lista');
const formulario = document.getElementById('formulario');
const mensaje = document.getElementById('mensaje');

async function pedir(ruta, opciones) {
  const respuesta = await fetch(ruta, opciones);
  if (respuesta.status === 204) return null;
  const datos = await respuesta.json();
  if (!respuesta.ok) throw new Error(datos.error || 'Error desconocido');
  return datos;
}

async function mostrarEstado() {
  try {
    const salud = await pedir('/api/salud');
    estado.textContent = `Todo en orden. Activo hace ${salud.segundosActivo} s, con Node ${salud.node}.`;
  } catch {
    estado.textContent = 'No se pudo consultar el servidor.';
  }
}

// Se usa textContent (nunca innerHTML) para que el texto del usuario no pueda inyectar HTML.
function dibujarNotas(notas) {
  lista.replaceChildren();

  if (notas.length === 0) {
    const vacio = document.createElement('li');
    vacio.className = 'vacio';
    vacio.textContent = 'Todavía no hay notas.';
    lista.append(vacio);
    return;
  }

  for (const nota of notas) {
    const item = document.createElement('li');

    const contenido = document.createElement('div');
    const titulo = document.createElement('strong');
    titulo.textContent = nota.titulo;
    const texto = document.createElement('span');
    texto.textContent = nota.texto;
    contenido.append(titulo, texto);

    const borrar = document.createElement('button');
    borrar.type = 'button';
    borrar.className = 'borrar';
    borrar.textContent = 'Borrar';
    borrar.addEventListener('click', async () => {
      await pedir(`/api/notas/${nota.id}`, { method: 'DELETE' });
      cargarNotas();
    });

    item.append(contenido, borrar);
    lista.append(item);
  }
}

async function cargarNotas() {
  dibujarNotas(await pedir('/api/notas'));
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  mensaje.textContent = '';
  const datos = Object.fromEntries(new FormData(formulario));

  try {
    await pedir('/api/notas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos),
    });
    formulario.reset();
    cargarNotas();
  } catch (error) {
    mensaje.textContent = error.message;
  }
});

mostrarEstado();
cargarNotas();
