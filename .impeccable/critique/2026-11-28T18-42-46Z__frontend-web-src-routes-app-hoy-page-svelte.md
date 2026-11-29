---
target: la pantalla /hoy
total_score: 26
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 3
target_identity: "file:C:\\Users\\Usuario\\dev\\javito\\frontend\\web\\src\\routes\\(app)\\hoy\\+page.svelte"
target_fingerprint: "sha256:b39fec2ff3f21e80e4f6868e47ab9091654ba688a484ab3b33a516f1ac8f7c5f"
target_path: "C:\\Users\\Usuario\\dev\\javito\\frontend\\web\\src\\routes\\(app)\\hoy\\+page.svelte"
timestamp: 2026-11-28T18-42-46Z
slug: frontend-web-src-routes-app-hoy-page-svelte
---
# Crítica de /hoy

Total 26/40 (Aceptable). P0: 0 · P1: 3 · P2: 2 · P3: 1. Detector: 0 hallazgos.

| # | Heurística | Nota | Problema clave |
|---|---|---|---|
| 1 | Visibilidad del estado | 3 | Toque optimista instantáneo; el aviso de fallo no dice qué hábito revirtió |
| 2 | Lenguaje del mundo real | 3 | Español natural; "Hoy me mantuve" acierta |
| 3 | Control y libertad | 3 | Desmarcar deshace; sin reintento tras revertir |
| 4 | Consistencia | 3 | `aria-pressed` correcto; etiqueta "Hecho" constante y check siempre visible |
| 5 | Prevención de errores | 3 | Serialización por hábito; `−` deshabilitado en 0 |
| 6 | Reconocimiento | 3 | Semana visible en cada tarjeta; "hoy" marcado sólo por un tinte |
| 7 | Flexibilidad | 2 | Sin acción por rutina, sin atajos, sin ocultar hechos |
| 8 | Minimalismo | 2 | ~5 piezas × 14 tarjetas; "Todos los días" repetido 11 veces |
| 9 | Recuperación de errores | 2 | Revertir es honesto; mensaje genérico y despegado de la fila |
| 10 | Ayuda | 2 | Nada explica cuota vs diario ni el punto relleno |

## Prioridades
- [P1] Botón principal "Hecho" de 32px de alto (Button sin size → h-8), ± de 36px, pastillas ~36px. fila-del-dia.svelte:114. Fix: h-11 / size-11 / min-h-11 en componentes propios.
- [P1] No hay resumen de "¿estoy sosteniendo el ritmo?". Fix: línea neutra bajo la fecha ("8 de 14 hoy · 2 de 3 cuotas cumplidas"), aria-live polite.
- [P1] Accesibilidad del toggle y del fallo: los 14 botones se anuncian "Hecho, presionado" sin nombre del hábito; aviso "No se pudo guardar" sin decir cuál. Fix: aria-label con título; mensaje con el nombre del hábito.
- [P2] Hecho y pendiente casi idénticos (CheckIcon incondicional, tinte 15%); ~2.200px de scroll a 390px. Fix: check sólo si hecho; fila compacta con toggle circular de 44px a la derecha; opcional colapsar hechos.
- [P2] Selector de rutinas: overflow horizontal con scrollbar oculta sin pista visual; rama "Inactivas" latente en /hoy. Fix: máscara de borde o wrap; prop para ocultar inactivas.
- [P3] py-10 + menú hamburguesa de 28px arriba a la derecha, fuera del pulgar. Fix: py-6 en móvil; evaluar barra inferior.

## Preguntas
1. ¿Por qué lo primero que ve el lunes es "0 / 3 esta semana"?
2. ¿Qué gana cada una de las cinco piezas de la tarjeta en el toque de dos segundos?
3. Si no hay celebración, ¿puede la pantalla dejar de pedir cuando todo está hecho?
