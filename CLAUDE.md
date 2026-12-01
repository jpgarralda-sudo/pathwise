# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Estado del repositorio

La web es una landing prototipo de **Parrilla y rebufo**. Sustituye a la antigua web de Pathwise, que sigue en el historial de git.

La web es estática (HTML + CSS, sin build): basta con abrir `index.html` en el navegador.
- `index.html`: una sola página con anclas (`#inicio`, `#servicios`, `#publico`, `#alcance`, `#aviso`).
- `css/estilos.css`: una única hoja con la paleta como variables en `:root` y clases estilo BEM en inglés (`block__element--modifier`).
- **Hero cinemático (`.hero`):** es una escena SVG en capas (gráfico de posiciones → palabra gigante → pista → sombra → UI). Las entradas son keyframes CSS con retrasos por elemento. [js/main.js](js/main.js) solo pone la variable `--p` (0–1, cuánto se ha hecho scroll del hero) y el CSS la usa en los *envoltorios* `.layer-*`. Las animaciones de entrada van en los hijos, para que los dos `transform` no se pisen. Con `prefers-reduced-motion` se desactiva todo.
- **Gráfico del hero:** sus cifras son **ilustrativas** y así se indica en la web. No las presentes como datos reales.
- **Formulario de aviso:** no tiene backend. Está desactivado y marcado como pendiente. No lo conectes a ningún servicio ni guardes correos sin que el equipo lo decida.
- **Fuentes:** Sora para titulares, la palabra gigante y los números (`--font-display`), y Onest para los textos (`--font`), desde Google Fonts.

## Convenciones

- Texto visible de la web en español; commits, nombres de variables, funciones, clases y comentarios de código en inglés.
- Sin emojis.
- No inventes datos ni cifras.
- Sin dependencias externas nuevas.

## Producto

Parrilla y rebufo es una herramienta de análisis de temporadas de Fórmula 1 con datos públicos y análisis retrospectivo.
- **Público:** principal, aficionados con interés analítico; secundario, periodistas y creadores de contenido.
- **Servicios:** dashboard interactivo e informes automáticos de carrera y temporada.
- **Fuera de alcance:** vídeo (salvo el mapa con la posición de los pilotos), tiempo real y predicciones en directo.
- **Tono:** cercano y divulgativo.
- Es un proyecto independiente, no afiliado a Formula 1: el descargo va en el pie. No uses logotipos de la F1 ni de equipos.

## Identidad visual

| Uso | Color |
|---|---|
| Fondo | `#1F1B18` |
| Superficies | `#2B2622`, `#362F2A` |
| Texto | `#F4EDE3` |
| Texto secundario | `#A89F94` |
| Acento principal (ámbar) | `#E8A33D` |
| Acento secundario (coral) | `#E07A5F` |
| Verde de datos | `#8DB59A` |

Evita el rojo intenso asociado a la marca de la F1.

## Equipo

Jorge (DAM, ASIR), Victor (Ciencia de Datos), Jaime (DAM, Información y Documentación). Sin roles fijos todavía.

@servidor-mcp/CLAUDE.md
