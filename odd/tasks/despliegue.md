# Despliegue de uso personal

Objetivo: correr Javito en Azure for Students para un solo usuario. Rama `feat/despliegue`, sin push.
Entrega: ask-on-risk. Pruebas: `dotnet test`, `pnpm --dir frontend/web exec vitest run`.

## Specs

- S1: el build de producción del SPA llama a la API en el mismo origen; desarrollo y e2e siguen usando `http://<host>:5256`.
- S2: existe un SQL de producción sin `DROP DATABASE`, sin cuentas ni datos demo, con la misma estructura que `database.sql` y categorías iniciales.
- S3: "no tengo docker en esta máquina y no pretendo tenerlo, no es negociable."
- S4: "las imagenes me importan un carajo" (sin respaldo ni almacenamiento aparte).

## Tasks

- T1 (S1, inline): URL de la API configurable por modo de build. Hecho; RED y GREEN en config.test.ts; build:azure compila con mismo origen.
- T2 (S2, inline): `deploy/produccion.sql`. Hecho; RED y GREEN en ScriptDeProduccionTests.
- T3 (S3, S4, inline): preparar la VM y la base. Hecho; `deploy/preparar-vm.sh`.
- T4 (S1-S4, inline): publicar y verificar. Publicado; health, SPA y 401 verificados por HTTPS. Falta la cuenta propia, cerrar el registro y probar desde el celular.

## Log

- L1: "¿Cómo podemos desplegar esto para uso propio para ir dandole uso real? Sin pensar en usuarios ni mostrar en demo, solo YO."
- 2026-12-05: recursos Azure creados (rg-javito, chilecentral, MySQL 8.4). `ForwardedHeaders` se resuelve con `ASPNETCORE_FORWARDEDHEADERS_ENABLED=true`, sin código.
- 2026-12-05: pnpm test:web 108/108, lint ok. Pendiente: dotnet test completo (servicio MySQL80 local apagado, requiere permisos de administrador).
- 2026-12-05: dotnet test 261/261 con MySQL80 encendido. VM preparada (7 tablas, 4 categorias, usuario de base javito_app sin DDL) y app publicada.
