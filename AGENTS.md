# AGENTS.md – context for AI coding assistants

> This file tells AI tools (Claude, Copilot, Cursor, ChatGPT...) how this project is built.
> Read it completely before suggesting or writing code. Keep it up to date in every milestone.

## Project
**CampusEvents** – a single-page application for student events (IT 2001 Web Programming lecture project).
Students browse campus events, register (limited seats) and write reviews. Admins manage events, clubs,
categories, registrations and users. The weather for an event day comes from the Open-Meteo API.

## Technology stack
- **Frontend:** HTML5, CSS3, JavaScript, jQuery 3, Bootstrap 5, spapp (hash-based SPA router),
  DataTables, Select2, Toastr, Highcharts. No frameworks (React/Vue/Angular are NOT allowed).
- **Backend:** PHP 8.2+, FlightPHP 3, PDO (MySQL). No other PHP framework.
- **Database:** MySQL 8.

## Folder structure
```
frontend/            static SPA – only HTML, CSS and JS
  index.html         app shell, every <section> in <main id="spapp"> is one view
  views/             HTML templates loaded by spapp
  css/  js/  assets/
backend/             REST API – only PHP
  index.php          FlightPHP entry point
  config/            config.example.php (committed), config.php (NOT committed)
  routes/            presentation layer – FlightPHP routes
  services/          business logic layer
  dao/               data access layer (PDO)
  utils/             exceptions, Validator, Roles
  middleware/        reusable FlightPHP middleware
  logs/              info.log / error.log (NOT committed)
docs/                ERD, AI log
database/campusevents.sql  schema + sample data
```

## Architecture rules (backend)
- **routes → services → dao**. A layer may only call the layer directly below it.
- Routes never contain SQL or business rules. DAOs never contain rules or HTTP code.
- **Services are the only layer that calls DAOs.** All validation and rules live in services.
- Every SQL query uses prepared statements. Writable columns are whitelisted in the DAO constructor.
- Services signal problems by throwing exceptions from `utils/exceptions.php`
  (`ValidationException` 400, `NotFoundException` 404, ...). Never `echo` or `exit` in a service.
- Services receive their DAOs through the constructor (`$dao = null` → default DAO) so they can be unit-tested.
- Changes to several tables in one action must use a transaction (`begin_transaction/commit/rollback`).

## Security & middleware rules
- All routes are protected by `AuthMiddleware` (group in `index.php`) except `GET /`, `/auth/register`, `/auth/login`, `/auth/google`.
- Never copy token checks into routes – use middleware (`->addMiddleware(...)` or the group).
- The logged-in user is `Flight::get('user')` (`id`, `email`, `role`...). Never trust a `user_id` or `role` from the request body.
- Passwords: `password_hash()` / `password_verify()` only. Never return the `password` column or the 2FA secret.
- Errors: throw exceptions; `ErrorMiddleware` answers with JSON. Never show stack traces, SQL or paths to the client.
- Log with `Logger::info()` / `Logger::error()`; never log passwords or tokens.
- Every new endpoint gets a documentation method with `#[OA\...]` attributes in `backend/public/v1/docs/paths/<X>Paths.php` (swagger-php 6).

## Frontend rules (MVC)
- `views/*.html` contain only HTML – **no `<script>`, no AJAX**.
- `js/services/*-service.js` are the **only** files that call the backend, always through `RestClient`
  (never `$.ajax` directly). Services know URLs, not the DOM.
- `js/controllers/*-controller.js` handle the DOM and events and call services. One controller per view,
  registered in `js/app.js` (`CONTROLLERS`).
- The JWT lives in `localStorage` (`Auth`); `RestClient` adds it to every request and handles 401/403.
- Admin-only UI uses the `admin-only` class – but every permission is ALSO checked by the backend.
- No hard-coded data: selects, lists and numbers always come from the API.

## Testing & deployment rules
- Every new business rule gets a unit test in `backend/tests/unit` (DAOs mocked); run `composer test`.
- New endpoints get an API test in `backend/tests/api` when they have permission rules.
- The CI pipeline (`.github/workflows/ci.yml`) must stay green – do not merge red branches.
- Configuration only via `Config::...()`; every value can be overridden by an environment variable.
- Never write secrets into `Dockerfile`, `docker-compose.yml`, workflows or committed files – use `.env` / GitHub Secrets.

## Rules the AI must follow
1. Never mix backend and frontend code. No PHP in `frontend/`, no HTML output from `backend/`.
2. Never commit or print secrets. Configuration values come from `Config::...()` only.
3. Keep the existing code style (see naming conventions). Do not introduce new libraries without asking.
4. Explain every change so that the student can defend it without AI help.

## Naming conventions
- PHP classes: `PascalCase` (`EventService`), PHP methods and variables: `snake_case` (`get_by_id`).
- JS objects: `PascalCase` (`EventService`), JS functions and variables: `camelCase`.
- Database tables: plural `snake_case` (`events`, `registrations`), columns `snake_case`.
- View files: `kebab-case.html` (`event-details.html`); view id = file name without `.html`.
