import { validarNota } from './calculos.js';

const CLAVE = 'boletin-daw:notas';

// Las notas se guardan como objeto { idModulo: nota }, por ejemplo { "prog": 7.5 }.

function esNotaCorrecta(nota) {
  return typeof nota === 'number' && validarNota(String(nota)).valida;
}

function esObjetoPlano(valor) {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

// toISOString() da la fecha en UTC: en España, entre las 00:00 y la 01:00
// o las 02:00 saldría la fecha del día anterior.
function fechaLocal(fecha) {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

export function guardarNotas(notas) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(notas));
    return true;
  } catch {
    // En modo incógnito o con el almacenamiento lleno setItem puede fallar
    return false;
  }
}

// Si se ha quitado un módulo de modulos.json, su nota vieja se descarta aquí.
export function cargarNotas(idsModulos) {
  let datos;
  try {
    datos = JSON.parse(localStorage.getItem(CLAVE));
  } catch {
    return {};
  }
  if (!esObjetoPlano(datos)) return {};

  const notas = {};
  for (const [id, nota] of Object.entries(datos)) {
    if (idsModulos.includes(id) && esNotaCorrecta(nota)) notas[id] = nota;
  }
  return notas;
}

export function borrarNotas() {
  try {
    localStorage.removeItem(CLAVE);
  } catch {
    // si no se puede acceder a localStorage tampoco había nada guardado
  }
}

export function exportarNotas(notas) {
  const hoy = fechaLocal(new Date());
  const contenido = { aplicacion: 'boletin-daw', fecha: hoy, notas };
  const blob = new Blob([JSON.stringify(contenido, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = `notas-daw-${hoy}.json`;
  document.body.append(enlace);
  enlace.click();
  enlace.remove();
  // Se libera un poco después para no cortar la descarga en algunos navegadores
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function leerArchivoNotas(archivo, idsModulos) {
  const texto = await archivo.text();

  let datos;
  try {
    datos = JSON.parse(texto);
  } catch {
    throw new Error('El archivo no es un JSON válido.');
  }
  if (!esObjetoPlano(datos) || !esObjetoPlano(datos.notas)) {
    throw new Error('El archivo no tiene el formato que genera "Exportar notas".');
  }

  const notas = {};
  for (const [id, nota] of Object.entries(datos.notas)) {
    if (!idsModulos.includes(id)) continue;
    if (!esNotaCorrecta(nota)) {
      throw new Error(`La nota del módulo "${id}" no es válida (${JSON.stringify(nota)}).`);
    }
    notas[id] = nota;
  }
  if (Object.keys(notas).length === 0) {
    throw new Error('El archivo no tiene notas de ningún módulo del ciclo.');
  }
  return notas;
}
