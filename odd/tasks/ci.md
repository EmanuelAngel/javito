# CI en GitHub Actions

Objetivo: que cada PR contra `main` corra todos los chequeos del repo y bloquee el merge si algo falla.
Rama `ci/workflow-de-chequeos`. Riesgo: item 5 (CI/entorno), con verificador independiente antes del PR.

## Specs

- S1: "Quiero uno en GitHub Actions que corra en cada PR contra `main`" y lo marque en rojo si algo falla.
  Sin protección de `main` (L4): el CI avisa, no bloquea.
- S2: alcance elegido: "3. Todo, e2e incluido: MySQL, secretos y navegador (msedge en Linux o pasar a
  chromium en CI)." Entran `lint:web`, `lint:api`, `check:web`, `check:api`, `test:web`, `build:web` y
  `test:e2e`.
- S3: "Secretos: **nunca** en el repo. Si hacen falta, dime qué secret de GitHub crear y con qué nombre;
  yo lo cargo. No inventes valores."
- S4: "El CI tiene que probarse **corriendo de verdad** en GitHub (PR de prueba, `gh run watch`), no solo
  "el YAML se ve bien". Pega el resultado real del run."
- S5: "Si cambias `playwright.config.ts` u otra config compartida, el uso local (`pnpm test:e2e` en
  Windows con Edge) tiene que seguir funcionando igual: verifícalo."
- S6: "Commits en Conventional Commits en español (`ci: agregar el workflow de chequeos del frontend`)."

## Tasks

- T1 (S1-S3, S6, inline): `.github/workflows/ci.yml` con los jobs `web`, `api` y `e2e`; MySQL como
  servicio descartable, sin secrets de GitHub. Commits `706b868` y `14d5ce7` (acciones en node24).
- T2 (S4, inline): PR #121 y `gh run watch`. Run 47760655714 sobre `14d5ce7`: web 126/126, api
  261/261, e2e 12/12.
- T3 (S5): descartada: el run pasó sin tocar `playwright.config.ts` ni otra config compartida.
- T4 (item 5): `gentle-ai-verify`: PASS, S1-S6 cumplidas, sin bloqueantes (L5).
- T5 (S1): checks obligatorios en la protección de `main`. Descartada por el usuario (L4).

## Log

- L1: pedido original del usuario: "Armar el CI de Javito" (alcance, requisitos por chequeo y forma de
  trabajo en el mensaje del 2026-12-07).
- L2: decisión de alcance: opción 3, "Todo, e2e incluido (recomendada)".
- L3: sin secrets de GitHub: el MySQL del runner es un contenedor descartable, así que su contraseña es un
  valor fijo del workflow; `Jwt:Clave` se genera al azar en cada run con `openssl rand` y se enmascara.
- L4: el usuario: "No protejamos main, prefiero esa flexibilidad por si algo pasa. De todos modos soy el
  admin así que aunque hubiese protección igual la podría traspasar y estoy solo en el proyecto".
- L5: verificador: PASS. Pendientes menores, no bloqueantes: acciones en tags y no en SHA, el paso de subir
  el reporte nunca se ejecutó (sólo corre si algo falla), y que se use Edge se infiere (el log no lo nombra).
