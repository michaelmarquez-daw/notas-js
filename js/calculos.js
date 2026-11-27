// Cálculos de notas (sin DOM, para poder probarlos en tests/calculos.test.html)

export const NOTA_MINIMA = 0;
export const NOTA_MAXIMA = 10;
export const NOTA_APROBADO = 5;

const formatoNota = new Intl.NumberFormat('es-ES', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function redondear(valor, decimales = 2) {
  // Con valor * 100 el 1.005 se redondea a 1.00
  return Number(Math.round(Number(`${valor}e${decimales}`)) + `e-${decimales}`);
}

export function validarNota(texto) {
  const limpio = String(texto).trim().replace(',', '.');

  if (limpio === '') {
    return { valida: true, valor: null, error: '' };
  }
  if (!/^-?\d+(\.\d+)?$/.test(limpio)) {
    return { valida: false, valor: null, error: 'Escribe un número, por ejemplo 7,5.' };
  }

  const valor = Number(limpio);
  // Con el signo se mira aparte porque "-0" pasaría el rango (-0 < 0 es false)
  if (limpio.startsWith('-') || valor < NOTA_MINIMA || valor > NOTA_MAXIMA) {
    return { valida: false, valor: null, error: 'La nota tiene que estar entre 0 y 10.' };
  }
  if (!/^\d+(\.\d{1,2})?$/.test(limpio)) {
    return { valida: false, valor: null, error: 'Pon como mucho dos decimales.' };
  }
  return { valida: true, valor, error: '' };
}

export function estaAprobado(nota) {
  return nota >= NOTA_APROBADO;
}

// La media del ciclo solo es oficial con todos los módulos con nota y aprobados.
export function esMediaOficial(notas, totalModulos) {
  return totalModulos > 0 && notas.length === totalModulos && notas.every(estaAprobado);
}

export function mediaSimple(notas) {
  if (notas.length === 0) return null;
  const suma = notas.reduce((total, nota) => total + nota, 0);
  return redondear(suma / notas.length);
}

// modulos: [{ nota, horas }]. Cada nota cuenta tanto como horas tiene el módulo.
export function mediaPonderada(modulos) {
  const totalHoras = modulos.reduce((total, m) => total + m.horas, 0);
  if (totalHoras === 0) return null;
  const sumaPonderada = modulos.reduce((total, m) => total + m.nota * m.horas, 0);
  return redondear(sumaPonderada / totalHoras);
}

export function contarResultados(notas) {
  const aprobados = notas.filter(estaAprobado).length;
  return { aprobados, suspensos: notas.length - aprobados };
}

export function calificacion(nota) {
  if (nota < 5) return 'Insuficiente';
  if (nota < 6) return 'Suficiente';
  if (nota < 7) return 'Bien';
  if (nota < 9) return 'Notable';
  return 'Sobresaliente';
}

export function formatearNota(nota) {
  return formatoNota.format(nota);
}
