---
target: la pantalla /hoy
total_score: 25
max_score: 40
na_heuristics: 
p0_count: 2
p1_count: 2
target_identity: "file:C:\\Users\\Usuario\\dev\\javito\\frontend\\web\\src\\routes\\(app)\\hoy\\+page.svelte"
target_fingerprint: "sha256:12af9c425f2541e08d308c22196e0089f06b816ec7c54de4863737b697596a9b"
target_path: "C:\\Users\\Usuario\\dev\\javito\\frontend\\web\\src\\routes\\(app)\\hoy\\+page.svelte"
timestamp: 2026-11-28T21-05-11Z
slug: frontend-web-src-routes-app-hoy-page-svelte
---
# Crítica de /hoy (2ª corrida)

Método: dual-agent (A: jd-judge-a · B: jd-judge-b). Total 25/40 (Aceptable). P0: 2 · P1: 2 · P2: 1. Detector: 0 hallazgos.
Medido: 16 tarjetas, mediana 104px, scroll 2295px en 390px; 4 de 16 tarjetas sobre el pliegue.

| # | Heurística | Nota | Problema clave |
|---|---|---|---|
| 1 | Estado del sistema | 3 | Sin estado "guardando" mientras el PUT está en vuelo |
| 2 | Lenguaje real | 3 | La cuota como piso nunca se explica |
| 3 | Control y libertad | 2 | Sin deshacer; no se corrige ayer desde /hoy |
| 4 | Consistencia | 4 | Tokens y componentes coherentes |
| 5 | Prevención de errores | 2 | 14 objetivos grandes con escritura instantánea y sin deshacer |
| 6 | Reconocimiento | 4 | Todo a la vista |
| 7 | Flexibilidad | 2 | Sin acciones por lote; filtro con scroll horizontal |
| 8 | Minimalismo | 2 | 98 puntos de día repetidos |
| 9 | Recuperación de errores | 3 | El aviso nombra el hábito; sin reintento |
| 10 | Ayuda | 1 | Nada explica cuota, abstinencia ni la franja |

## Prioridades
- [P0] El ritmo semanal no está en pantalla: sólo "N de 14 hoy" en text-sm y las cuotas como cláusula.
- [P0] El conteo semanal ("1 de 3") sólo existe en aria-label; a la vista hay "3 por semana" y pips de 8px.
- [P1] Scroll de 2295px con la columna de toggles irregular (items-center con títulos de 2 líneas).
- [P1] Sin deshacer ni estado pendiente.
- [P2] Filtro de rutinas: más de 4 opciones en scroll horizontal oculto.

## Preguntas
1. Si la cuota libre es el diferencial, ¿por qué es lo más chico de la pantalla?
2. ¿"8 de 14" informa o puntúa?
3. ¿La pantalla es para registrar o para sostener el ritmo?
