# CI en GitHub Actions

Objetivo: que cada PR contra `main` corra todos los chequeos del repo y bloquee el merge si algo falla.
Rama `ci/workflow-de-chequeos`. Riesgo: item 5 (CI/entorno), con verificador independiente antes del PR.

## Specs

- S1: "Quiero uno en GitHub Actions que corra en cada PR contra `main` y bloquee el merge si algo falla."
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
  servicio descartable, sin secrets de GitHub.
- T2 (S4, inline): PR real y `gh run watch` hasta un run en verde; se diagnostica cualquier falla.
- T3 (S5): sólo si T2 obliga a tocar config compartida; verificar `pnpm test:e2e` local en Windows.
- T4 (item 5): verificador independiente (`gentle-ai-verify`) antes de dar el PR por listo.
- T5 (S1): checks obligatorios en la protección de `main`. Es un cambio en la configuración del repo y lo
  decide el usuario.

## Log

- L1: pedido original del usuario: "Armar el CI de Javito" (alcance, requisitos por chequeo y forma de
  trabajo en el mensaje del 2026-12-07).
- L2: decisión de alcance: opción 3, "Todo, e2e incluido (recomendada)".
- L3: sin secrets de GitHub: el MySQL del runner es un contenedor descartable, así que su contraseña es un
  valor fijo del workflow; `Jwt:Clave` se genera al azar en cada run con `openssl rand` y se enmascara.
