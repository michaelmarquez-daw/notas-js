import {
  validarNota,
  mediaSimple,
  mediaPonderada,
  contarResultados,
  esMediaOficial,
  estaAprobado,
  calificacion,
  formatearNota,
} from './calculos.js';
import { guardarNotas, cargarNotas, borrarNotas, exportarNotas, leerArchivoNotas } from './almacen.js';

const NOMBRE_CURSO = { 1: 'Primer curso', 2: 'Segundo curso' };
const AMBITO = { todos: 'del ciclo completo', 1: 'de primer curso', 2: 'de segundo curso' };

const tabla = document.querySelector('#tabla-notas');
const plantillaFila = document.querySelector('#plantilla-fila');
const avisoCarga = document.querySelector('#aviso-carga');
const filtroCurso = document.querySelector('#filtro-curso');
const grafico = document.querySelector('#grafico');
const mensaje = document.querySelector('#mensaje');
const archivoImportar = document.querySelector('#archivo-importar');

let modulos = [];
let notas = {};

async function cargarModulos() {
  const respuesta = await fetch('data/modulos.json');
  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al pedir data/modulos.json`);
  }
  return respuesta.json();
}

function crearFila(modulo) {
  const fila = plantillaFila.content.firstElementChild.cloneNode(true);
  const idCampo = `nota-${modulo.id}`;
  const idError = `error-${modulo.id}`;

  fila.dataset.id = modulo.id;
  const etiqueta = fila.querySelector('label');
  etiqueta.htmlFor = idCampo;
  etiqueta.textContent = modulo.nombre;
  fila.querySelector('.col-horas').textContent = `${modulo.horas} h`;

  const campo = fila.querySelector('.campo-nota');
  campo.id = idCampo;
  campo.dataset.id = modulo.id;
  campo.setAttribute('aria-describedby', `ayuda-notas ${idError}`);

  fila.querySelector('.error').id = idError;
  return fila;
}

function pintarTabla() {
  for (const curso of [1, 2]) {
    const cuerpo = document.createElement('tbody');
    cuerpo.dataset.curso = curso;

    const filaCurso = document.createElement('tr');
    filaCurso.className = 'fila-curso';
    const titulo = document.createElement('th');
    titulo.scope = 'rowgroup';
    titulo.colSpan = 4;
    titulo.textContent = NOMBRE_CURSO[curso];
    filaCurso.append(titulo);
    cuerpo.append(filaCurso);

    modulos
      .filter((m) => m.curso === curso)
      .forEach((m) => cuerpo.append(crearFila(m)));
    tabla.append(cuerpo);
  }
}

function notaComoTexto(nota) {
  if (nota === undefined || nota === null) return '';
  return String(nota).replace('.', ',');
}

function rellenarCampos() {
  for (const campo of tabla.querySelectorAll('.campo-nota')) {
    campo.value = notaComoTexto(notas[campo.dataset.id]);
    mostrarError(campo, '');
    actualizarResultado(campo.dataset.id);
  }
}

// El error va en la celda de Calificación, en lugar de la calificación,
// para que no se apriete en la columna estrecha de la nota.
function mostrarError(campo, texto) {
  const error = document.getElementById(`error-${campo.dataset.id}`);
  const calificacionFila = campo.closest('tr').querySelector('.calificacion');
  error.textContent = texto;
  error.hidden = texto === '';
  calificacionFila.hidden = texto !== '';
  if (texto) {
    campo.setAttribute('aria-invalid', 'true');
  } else {
    campo.removeAttribute('aria-invalid');
  }
}

function actualizarResultado(id) {
  const celda = tabla.querySelector(`tr[data-id="${id}"] .celda-resultado`);
  const texto = celda.querySelector('.calificacion');
  const nota = notas[id];
  celda.classList.remove('aprobado', 'suspenso');

  if (nota === undefined) {
    texto.textContent = 'Sin nota';
    return;
  }
  texto.textContent = calificacion(nota);
  celda.classList.add(estaAprobado(nota) ? 'aprobado' : 'suspenso');
}

function modulosVisibles() {
  const curso = filtroCurso.value;
  if (curso === 'todos') return modulos;
  return modulos.filter((m) => m.curso === Number(curso));
}

function textoMedia(media) {
  return media === null ? 'sin notas' : formatearNota(media);
}

// "Oficial" solo cuando todos los módulos que se ven tienen nota y están aprobados.
// Con el filtro de un curso no es la media del ciclo, así que se dice de qué curso es.
function etiquetaMedia(listaNotas, totalVisibles) {
  if (!esMediaOficial(listaNotas, totalVisibles)) return 'Media provisional';
  if (filtroCurso.value === 'todos') return 'Media del ciclo (oficial)';
  return `Media ${AMBITO[filtroCurso.value]}`;
}

function actualizarResumen() {
  const visibles = modulosVisibles();
  const conNota = visibles
    .filter((m) => notas[m.id] !== undefined)
    .map((m) => ({ nota: notas[m.id], horas: m.horas }));
  const listaNotas = conNota.map((m) => m.nota);
  const { aprobados, suspensos } = contarResultados(listaNotas);

  document.querySelector('#ambito').textContent = AMBITO[filtroCurso.value];
  document.querySelector('#media-ponderada').textContent = textoMedia(mediaPonderada(conNota));
  const etiqueta = etiquetaMedia(listaNotas, visibles.length);
  const media = textoMedia(mediaSimple(listaNotas));
  document.querySelector('#etiqueta-media').textContent = etiqueta;
  document.querySelector('#media-simple').textContent = media;
  document.querySelector('#media-movil').textContent = `${etiqueta}: ${media}`;
  document.querySelector('#num-aprobados').textContent = aprobados;
  document.querySelector('#num-suspensos').textContent = suspensos;
  document.querySelector('#num-pendientes').textContent = visibles.length - conNota.length;

  pintarGrafico(visibles);
}

function pintarGrafico(lista) {
  grafico.replaceChildren();

  for (const modulo of lista) {
    const nota = notas[modulo.id];
    const elemento = document.createElement('li');

    const siglas = document.createElement('abbr');
    siglas.className = 'grafico-siglas';
    siglas.title = modulo.nombre;
    siglas.textContent = modulo.siglas;

    const pista = document.createElement('span');
    pista.className = 'grafico-pista';
    pista.setAttribute('aria-hidden', 'true');
    const barra = document.createElement('span');
    barra.className = 'grafico-barra';
    pista.append(barra);

    const valor = document.createElement('span');
    valor.className = 'grafico-valor';
    elemento.append(siglas, pista, valor);
    if (nota === undefined) {
      valor.textContent = '-';
      valor.title = 'Sin nota';
      elemento.classList.add('sin-nota');
    } else {
      barra.style.setProperty('--nota', nota);
      valor.textContent = formatearNota(nota);
      elemento.classList.add(estaAprobado(nota) ? 'aprobado' : 'suspenso');
    }
    grafico.append(elemento);
  }
}

function avisar(texto, tipo = 'ok') {
  mensaje.textContent = texto;
  mensaje.dataset.tipo = tipo;
}

function cambiarNota(id, valor) {
  if (valor === null) {
    delete notas[id];
  } else {
    notas[id] = valor;
  }
  if (!guardarNotas(notas)) {
    avisar('No se han podido guardar las notas en este navegador.', 'error');
  }
  actualizarResultado(id);
  actualizarResumen();
}

// Mientras se escribe solo se recalcula; el mensaje de error se enseña al salir
// del campo para no marcar en rojo un "7," que el usuario aún no ha terminado.
function procesarCampo(campo, alSalir) {
  if (!campo.matches('.campo-nota')) return;
  const { valida, valor, error } = validarNota(campo.value);

  if (valida) {
    mostrarError(campo, '');
    cambiarNota(campo.dataset.id, valor);
    if (alSalir) campo.value = notaComoTexto(valor);
  } else {
    if (notas[campo.dataset.id] !== undefined) cambiarNota(campo.dataset.id, null);
    if (alSalir) mostrarError(campo, error);
  }
}

function aplicarFiltro() {
  for (const cuerpo of tabla.tBodies) {
    cuerpo.hidden = filtroCurso.value !== 'todos' && cuerpo.dataset.curso !== filtroCurso.value;
  }
  actualizarResumen();
}

async function importar() {
  const archivo = archivoImportar.files[0];
  if (!archivo) return;
  if (Object.keys(notas).length > 0 && !confirm('Importar sustituye las notas que tienes ahora. ¿Continuar?')) {
    archivoImportar.value = '';
    return;
  }

  try {
    const importadas = await leerArchivoNotas(archivo, modulos.map((m) => m.id));
    notas = importadas;
    guardarNotas(notas);
    rellenarCampos();
    actualizarResumen();
    const total = Object.keys(notas).length;
    avisar(`Importadas ${total} ${total === 1 ? 'nota' : 'notas'} desde ${archivo.name}.`);
  } catch (error) {
    avisar(`No se ha podido importar: ${error.message}`, 'error');
  } finally {
    // Para poder volver a elegir el mismo archivo y que salte otra vez "change"
    archivoImportar.value = '';
  }
}

function borrarTodo() {
  if (Object.keys(notas).length === 0) {
    avisar('No hay notas que borrar.');
    return;
  }
  if (!confirm('¿Seguro que quieres borrar todas las notas? Si no las has exportado, se pierden.')) {
    return;
  }
  notas = {};
  borrarNotas();
  rellenarCampos();
  actualizarResumen();
  avisar('Se han borrado todas las notas.');
}

function exportar() {
  if (Object.keys(notas).length === 0) {
    avisar('Todavía no hay ninguna nota para exportar.', 'error');
    return;
  }
  exportarNotas(notas);
  avisar('Archivo de notas descargado.');
}

function registrarEventos() {
  tabla.addEventListener('input', (e) => procesarCampo(e.target, false));
  tabla.addEventListener('change', (e) => procesarCampo(e.target, true));
  filtroCurso.addEventListener('change', aplicarFiltro);
  document.querySelector('#boton-exportar').addEventListener('click', exportar);
  document.querySelector('#boton-importar').addEventListener('click', () => archivoImportar.click());
  archivoImportar.addEventListener('change', importar);
  document.querySelector('#boton-borrar').addEventListener('click', borrarTodo);
}

async function iniciar() {
  try {
    modulos = await cargarModulos();
  } catch (error) {
    avisoCarga.textContent =
      'No se han podido cargar los módulos. Abre la página desde un servidor (Live Server o XAMPP), no con doble clic. ' +
      `(${error.message})`;
    avisoCarga.classList.add('aviso-error');
    document.querySelectorAll('.botones button').forEach((boton) => {
      boton.disabled = true;
    });
    return;
  }

  avisoCarga.remove();
  notas = cargarNotas(modulos.map((m) => m.id));
  pintarTabla();
  rellenarCampos();
  actualizarResumen();
  registrarEventos();
}

iniciar();
