# ADR-005: Backend en PHP 8.5 con Docker Compose (sustituye la propuesta Node.js de ADR-001)

- **Estado:** Propuesto (pendiente de validación docente). Sustituye, cuando se implemente, la parte de backend de [ADR-001](001-arquitectura-y-stack-tecnologico.md); el resto de ADR-001 (cliente vanilla, PostgreSQL/SQL, Docker, CI/CD) sigue vigente.
- **Fecha:** 2026-12-28
- **Decisores:** Jose Robles (docente/arquitecto).
- **Relacionados:** [ADR-001](001-arquitectura-y-stack-tecnologico.md), [ADR-002](002-contrato-api-openapi-vs-wsdl.md), [OpenAPI](../../docs/03-api-contract/openapi.yaml), [Programa oficial IFCD0210](../../docs/IFCD0210%20Programa%20oficial.pdf).

---

## 1. Contexto

ADR-001 proponía **Node.js + PostgreSQL + RabbitMQ** para el MVP 2 (entorno servidor). El 2026-12-28 se plantea usar **PHP 8.5** como lenguaje del backend y **Docker Compose** como entorno reproducible. El programa oficial IFCD0210 no impone un lenguaje concreto: exige capacidades de programación orientada a objetos, acceso a datos con SQL/transacciones, intercambio XML/JSON, servicios distribuidos (SOAP/WSDL en el BOE, complementado por REST/OpenAPI en ADR-002), documentación, pruebas e implantación. PHP 8.5 cubre todos esos contenidos y es una elección habitual y empleable en el mercado actual.

La app frontend actual funciona sin backend (`pnpm start`, `localStorage`, Zero-PII). El backend no debe convertirse en requisito para estudiar el temario ni para usar la Academia.

---

## 2. Decisión

1. **Lenguaje backend:** PHP **8.5** con tipado estricto (`declare(strict_types=1)`), PSR-12, autocarga PSR-4 vía Composer, PHPUnit y PHPStan/nivel estático en CI.
2. **Arquitectura:** Hexagonal / Puertos y Adaptadores en `src/backend/` (dominio puro, casos de uso, adaptadores HTTP/DB/cola), coherente con ADR-001 y con el contrato OpenAPI.
3. **Persistencia:** base de datos relacional vía **PDO con consultas preparadas**; transacciones ACID para UF1845. Se usará PostgreSQL (alternativa documentada: MariaDB/MySQL) en contenedor, con migraciones versionadas.
4. **Contrato:** se mantiene `docs/03-api-contract/openapi.yaml` como contrato Contract-First; PHP implementa esos endpoints (`/api/v1/...`) sin romper el desacoplamiento del frontend.
5. **Docker Compose:** estructura en `infra/`:
   - `infra/docker/php/Dockerfile` a partir de `php:8.5-fpm` (o `php:8.5-apache` si se simplifica), usuario no root, extensiones PDO/pdo_pgsql/opcache, Composer multi-stage si aplica.
   - `infra/docker/web/` (Nginx o Caddy) si se separa FPM.
   - `compose.yaml` con servicios `web`, `php`/`app`, `db` y, opcionalmente, `adminer` y `mailpit`/`rabbitmq` para UF1846.
   - `healthchecks`, redes internas, volúmenes nombrados, `.env.example` versionado y `.env` ignorado; sin secretos en el repo.
6. **Momento de implementación:** el esqueleto Docker + PHP 8.5 se creará al entrar en **MF0492_3** o cuando se pida expresamente. Hasta entonces, la Academia y el frontend siguen 100 % estáticos.
7. **Seguridad y privacidad:** Zero-PII también en backend (alias/hash anónimos), validación de entrada, cabeceras de seguridad, control de acceso por roles, sin claves en el repositorio, dependencias bloqueadas por lockfile de Composer, imagen base fijada por versión/digest.
8. **UF1846 / distribuidos:** se explicará SOAP/WSDL como exige el BOE y se practicará REST/JSON/OpenAPI; si se usa mensajería, RabbitMQ en Compose con cliente PHP.

---

## 3. Alternativas descartadas

- **Node.js (ADR-001 original):** válido, pero se descarta por decisión del proyecto de usar PHP 8.5 como lenguaje servidor didáctico. Se documenta el cambio para no dejar documentación contradictoria.
- **PHP monolítico sin capas ni tests:** descartado por seguridad y por no cubrir los criterios de arquitectura/calidad.
- **Backend obligatorio para la app:** descartado; el frontend debe seguir funcionando en `pnpm start` y la Academia en local.

---

## 4. Consecuencias

- **Positivas:** entorno reproducible en cualquier aula con Docker; stack muy empleable; PHP 8.5 moderno (tipos estrictos, propiedades readonly, enums, pipe operator, etc.) como complemento actual del temario oficial; mismo contrato OpenAPI para el frontend.
- **Negativas / riesgos:** hay que actualizar ADR-001, README, roadmap y guía de uso; requiere Docker en el aula o alternativa local; la imagen PHP 8.5 debe fijarse y auditarse; más superficie que mantener.
- **Acciones futuras:** enlazar desde ADR-001 una nota de «parcialmente sustituido por ADR-005»; añadir job de CI con PHPUnit/PHPStan y build Docker cuando exista backend; actualizar `openapi.yaml` si cambia el servidor de desarrollo.

---

## 5. Estado de implementación (2026-12-28)

- [x] Decisión documentada.
- [ ] Nota de sustitución en ADR-001 y README (se hará al aprobar/implantar).
- [ ] Estructura `infra/docker/` + `compose.yaml` (pendiente, fase MF0492).
- [ ] Esqueleto `src/backend/` con Composer, PSR-4, PHPUnit y un endpoint de salud (pendiente).
