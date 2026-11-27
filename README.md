# Boletín de notas DAW

Calculadora de la media del ciclo de Desarrollo de Aplicaciones Web. Metes la nota de cada módulo de 1º y 2º y la página calcula la media del ciclo, la media ponderada por horas y cuántos módulos llevas aprobados, con un pequeño gráfico de barras. Las notas se quedan guardadas en el navegador y se pueden exportar a un archivo JSON.

![Captura de la aplicación](docs/captura.png)

## Qué practico

Módulo de **Desarrollo web en entorno cliente** (2º DAW):

- Módulos ES (`import` / `export`) y separar la lógica pura del código que toca el DOM.
- `fetch` + `async/await` para leer un JSON con los módulos del ciclo.
- Creación de elementos con `<template>`, delegación de eventos (`input` y `change` en la tabla).
- Validación de formularios con mensajes por campo y atributos ARIA (`aria-invalid`, `aria-describedby`).
- `localStorage` para guardar las notas y `JSON.parse` con control de errores.
- Descarga de un archivo con `Blob` y `URL.createObjectURL`, y lectura de un archivo con `<input type="file">`.
- Gráfico de barras hecho solo con HTML y CSS (una variable CSS `--nota` por barra).
- Pruebas sencillas de las funciones de cálculo que se ejecutan en el navegador.

También repasa algo de **Diseño de interfaces web**: tabla accesible, foco visible con teclado y diseño adaptable hasta 375 px.

## Tecnologías

HTML5, CSS3 y JavaScript (ES modules), sin librerías ni frameworks. Los datos de los módulos están en JSON.

## Cómo ejecutarlo

La página usa `fetch` y módulos de JavaScript, así que **no funciona abriendo el `index.html` con doble clic** (el navegador bloquea `file://`). Hace falta un servidor local, cualquiera de estos sirve:

**Con VS Code y Live Server**

1. Abrir la carpeta `notas-js` en VS Code.
2. Clic derecho en `index.html` y "Open with Live Server".

**Con XAMPP**

1. Copiar la carpeta `notas-js` dentro de `C:\xampp\htdocs\`.
2. Arrancar Apache desde el panel de XAMPP.
3. Abrir `http://localhost/notas-js/` en el navegador.

Las notas se guardan solas al escribirlas. "Importar notas" sustituye las que hay, así que si ya tienes alguna la página pide confirmación antes, igual que "Borrar todas".

**Pruebas**

Con el servidor en marcha, abrir `tests/calculos.test.html` (por ejemplo `http://localhost/notas-js/tests/calculos.test.html`). Arriba sale cuántas pruebas pasan y debajo cada una en verde (OK) o en rojo (FALLO).

## Estructura

```
notas-js/
├── index.html              página principal
├── css/
│   └── estilos.css
├── js/
│   ├── main.js             DOM y eventos
│   ├── calculos.js         medias, redondeo y validación (funciones puras)
│   └── almacen.js          localStorage, exportar e importar JSON
├── data/
│   └── modulos.json        módulos de 1º y 2º con sus horas
├── tests/
│   └── calculos.test.html  pruebas de calculos.js en el navegador
└── docs/
    └── captura.png
```

## Decisiones técnicas

- **`calculos.js` no toca el DOM.** Así las funciones de medias y validación se pueden probar solas en `tests/calculos.test.html` sin cargar la página entera.
- **Campo de texto con `inputmode="decimal"` en vez de `type="number"`.** En español escribimos "7,5" y el `type="number"` se comporta distinto según el navegador con la coma. Con texto valido yo el formato y el mensaje de error es siempre el mismo.
- El mensaje de error sale al salir del campo y no mientras se escribe, porque si no al escribir "7," ya saldría en rojo antes de terminar. Mientras se escribe solo se recalcula la media con las notas que son válidas.
- **Redondeo pasando por notación exponencial.** `Math.round(1.005 * 100) / 100` da 1 por cómo se guardan los decimales en binario; con `Number("1.005e2")` sale bien. Hay una prueba para ese caso.
- Las horas de cada módulo están en `modulos.json` y son aproximadas. Si en otro centro cambian, solo hay que tocar ese archivo y no el código (las notas guardadas de un módulo que se quite se descartan al cargar). La FCT no está porque se califica como apto o no apto.

Nota: la nota oficial del ciclo es la media aritmética de los módulos, por eso es la cifra grande del resumen. La media ponderada la añadí porque me interesaba ver cuánto pesa cada módulo según sus horas. Las notas oficiales de cada módulo son enteras; la página admite decimales para ir calculando con notas de evaluaciones, y la columna Calificación es orientativa.
