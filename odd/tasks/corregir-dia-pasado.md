# Corregir un día pasado (`HU-REG-03`)

Rama: `feat/corregir-dia-pasado` · Feature: permitir registrar, corregir y desmarcar días de los últimos 7 desde la cuadrícula del detalle del hábito (`/historial/[id]`), bloqueando escritura más atrás de 7 días en el backend.

## Specs

- **S1** (`HU-REG-03`): «Puedo registrar y corregir cualquier día de los últimos 7». En la UI la ventana editable es `[hoy - 6, hoy]` (7 días calendario locales contando hoy), incluyendo celdas en estado `neutro` (anteriores a la primera marca del hábito).
- **S2** (`HU-REG-03`): «Más atrás de 7 días, el registro es de solo lectura». En el backend, `PUT` y `DELETE /api/habitos/{id}/registros/{fecha}` aceptan únicamente `[hoyUtc - 7, hoyUtc + 1]` (margen de ±1 día por huso horario UTC, coherente con el techo `hoyUtc + 1` existente); fuera de esa ventana responden `400` con `codigo: "fecha_fuera_de_rango"`. Los endpoints de lectura (`GET /api/dias/{fecha}`, `GET /api/historial`, `GET /api/habitos/{id}/historial`) siguen leyendo historia vieja sin restricción de 7 días.
- **S3** (`HU-REG-03`): «La corrección usa las mismas reglas que el día de hoy» y «Un día corregido vale igual que uno registrado en el momento». Al guardar o quitar un día pasado, la cuadrícula y las estadísticas del detalle (`cumplidos`, `evaluables`, `porcentaje`) se actualizan con el nuevo estado.
- **S4** (Meta congelada en `contador`): Si un hábito `contador` ya tiene registro en `(habito_id, fecha)`, `PUT /api/habitos/{id}/registros/{fecha}` conserva su `meta_objetivo` original y recalcula `completado = valor >= meta_objetivo`. Si el día estaba vacío (o su registro fue borrado con `DELETE`), usa la `meta_valor` actual del hábito. Para `si_no` y `abstinencia`, `meta_objetivo` es siempre `1`.
- **S5** (Contrato de detalle del hábito): `GET /api/habitos/{id}/historial` incluye `activo`, `metaValor` y `unidad` del hábito, y en cada celda de `cuadricula` incluye `valor` y `metaObjetivo` (nulos si no hay registro) para alimentar el tooltip y el editor sin un segundo request.
- **S6** (Superficie y hábitos archivados): La edición vive únicamente en `/historial/[id]` (`/hoy` no se toca y no se crea `/habitos/[id]`). Si el hábito está archivado (`activo = false`), toda la cuadrícula es de solo lectura con un aviso discreto (coherente con `400 habito_archivado` del backend).
- **S7** (Señal visual en cuadrícula): Se conservan los mismos colores de estado (`cumplido`, `vacio`, `neutro`). Los días editables se distinguen por cursor puntero, hover y anillo de selección; el tooltip indica si es editable o solo lectura y, en `contador`, muestra `valor / meta` cuando hay registro.
- **S8** (Editor contextual): Debajo de la cuadrícula en `/historial/[id]`. Arranca cerrado con una línea guía discreta («Tocá un día de los últimos 7 para corregirlo»). Al elegir una celda editable muestra la fecha y controles: para `si_no`/`abstinencia`, botón directo de marcar/desmarcar; para `contador`, input numérico + botones `+/−` + botón explícito «Guardar» + botón «Quitar registro» (solo si ya existe marca). `+page.svelte` se mantiene en ≤ 150 líneas.
- **S9** (Fuera de alcance): Notas (`HU-REG-05`, diferido a `#74`), backfill libre de más de 7 días, y cambios en `/hoy`.

## Tasks

- [x] **T1** (S2, S3, S4, S5) — Backend: ventana de 7 días en escritura (`PUT`/`DELETE`), meta congelada al editar `contador`, ampliar DTO de `GET /api/habitos/{id}/historial` (`activo`, `metaValor`, `unidad`, `valor`/`metaObjetivo` por celda) y pruebas de integración. Ruta: `delegated` (`gentle-ai-worker` + `gentle-ai-verify`, `Risk: item 3`). Commit: `2f8305d`.
- [x] **T2** (S1, S3, S6, S7, S8, S9) — Frontend + docs: cuadrícula interactiva en `/historial/[id]`, editor contextual `editor-de-dia.svelte`, aviso de archivado, pruebas vitest, `svelte_autofixer`, checks/lint/build y actualizar checklist de `HU-REG-03` en `docs/proyecto/historias-de-usuario.md`. Ruta: `delegated` (`gentle-ai-worker`). Commit: `9b32192`.

## Log

- **L1** — Pedido original del usuario: «Veamos cómo hacer la feature de editar un día pasado, recordame qué dejamos de eso en las docs»
- **L2** — Decisiones acordadas en grilling (Rondas 1–3, todas aceptadas por el usuario):
  1. Editar únicamente desde `/historial/[id]` (`/hoy` sin cambios, sin crear `/habitos/[id]`).
  2. Ventana: `[hoy - 6, hoy]` en UI (7 días calendario locales); `[hoyUtc - 7, hoyUtc + 1]` en backend solo en `PUT`/`DELETE`.
  3. Meta congelada: conservar `meta_objetivo` existente al editar un `contador` ya registrado; usar meta actual solo en día vacío.
  4. Notas (`HU-REG-05`) fuera de alcance (`#74`).
  5. Editor contextual debajo de la cuadrícula para todos los tipos de hábito.
  6. Celdas `neutro` dentro de `[hoy - 6, hoy]` son editables.
  7. Hábitos archivados: cuadrícula entera de solo lectura con aviso discreto.
  8. Reusar `400 fecha_fuera_de_rango` en `PUT`/`DELETE` fuera de ventana.
  9. Editor arranca cerrado con línea guía; `contador` guarda con botón explícito «Guardar» + «Quitar registro».
  10. Mismos colores de estado; editables diferenciados por hover/selección + tooltip con valor/meta en `contador`.
- **L3** — Autorización del usuario: «Arrancá.»
- **L4** — T1 cerrado y verificado independientemente (`gentle-ai-verify`: S2, S3, S4, S5 cumplidos; `pnpm check:api` 267/267, `pnpm lint:api` 0). Commit `2f8305d` (slice 1: 418 líneas). Siguiente: T2 (frontend + docs).
- **L5** — T2 cerrado y verificado (`pnpm lint:web`, `pnpm check:web` 0 errores/advertencias, `pnpm test:web` 32 archivos / 166 tests, `pnpm build:web`, `svelte-autofixer` limpio, `+page.svelte` 146 líneas ≤ 150). Commit `9b32192` (slice 2: 895 líneas; total rama 1313 líneas — evaluar PR encadenado o por slice al publicar). Feature `HU-REG-03` completa en `feat/corregir-dia-pasado`.
