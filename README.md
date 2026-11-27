# Boletín de notas DAW

Página para calcular la media del ciclo. Metes la nota de cada módulo de 1º y 2º y te dice la media del ciclo, la media ponderada por horas y cuántos módulos llevas aprobados, con un gráfico de barras. Las notas se guardan en el navegador y se pueden exportar e importar en JSON.

Demo: https://michaelmarquez-daw.github.io/notas-js/

![Captura de la aplicación](docs/captura.png)

Es del módulo de Desarrollo web en entorno cliente (2º de DAW) y está hecha sin librerías: módulos ES, `fetch` para leer `data/modulos.json`, `localStorage`, validación con un mensaje en cada campo y el gráfico hecho solo con CSS.

## En local

Usa `fetch` y módulos, así que con doble clic en `index.html` no funciona: hay que abrirla con un servidor (Live Server de VS Code, por ejemplo). Las pruebas de los cálculos están en `tests/calculos.test.html`.

## Notas

- `calculos.js` no toca el DOM, así las medias y la validación se pueden probar por separado.
- La nota es un campo de texto con `inputmode="decimal"` y no `type="number"`, porque con la coma ("7,5") cada navegador hace una cosa.
- Las horas de cada módulo están en `modulos.json` y son aproximadas. La FCT no está porque es apto o no apto.
- La cifra grande es la media aritmética. Solo pone "oficial" cuando todos los módulos tienen nota y están aprobados, porque antes la media del ciclo no existe; mientras tanto sale como "Media provisional". La ponderada por horas la añadí porque quería ver cuánto pesa cada módulo. Las notas oficiales son enteras, pero dejo poner decimales para ir calculando con las de cada evaluación.
- En pantallas estrechas el resumen queda debajo de la tabla, así que al final de la tabla hay una línea fija con la media para verla mientras escribes.
