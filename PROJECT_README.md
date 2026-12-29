# CampusEvents – Student Events at IBU

> Example of the README every project must have (see *Project Requirements → README*).
> In your repository this file is called `README.md` and lives in the root.

**Live application:** https://campusevents.example.com/frontend/  ← replace with your link
**API documentation (Swagger):** https://campusevents.example.com/backend/public/v1/docs/

## Description
CampusEvents is a single-page web application for student events on campus. Students browse concerts, hackathons,
sports and workshops, register for events (limited seats, max. 3 upcoming registrations), cancel and write reviews.
Administrators manage events, clubs, categories, registrations (check-in) and users, and see campus statistics.
A weather planner shows the forecast for any city and for the day of every event.

**Stack:** HTML, CSS, JavaScript, jQuery, Bootstrap 5, spapp, DataTables, Select2, Highcharts, jQuery Validation ·
PHP 8.3, FlightPHP 3, PDO, firebase/php-jwt, swagger-php · MySQL 8.

## Entities and relationships
| Entity | Relationships |
|--------|---------------|
| users | 1:N registrations, 1:N reviews |
| clubs | 1:N events |
| categories | 1:N events |
| events | N:1 club, N:1 category, 1:N registrations, 1:N reviews |
| registrations | N:1 user, N:1 event (status registered / cancelled / attended) |
| reviews | N:1 user, N:1 event (one review per student per event) |

ER diagram: [docs/ERD.md](docs/ERD.md)

## Roles and test accounts
| Role | Email | Password | Can do |
|------|-------|----------|--------|
| admin | admin@campusevents.ba | Admin123! | everything, user management, check-in |
| student | lana@campusevents.ba | Student123! | browse, register/cancel own registrations, own reviews, personal dashboard |
| student | ema@campusevents.ba | Student123! | (has 3 upcoming registrations – shows the limit) |

## External API
[Open-Meteo](https://open-meteo.com) (free, no API key) – the **Weather planner** page shows the daily forecast for
any city, and every event page shows the weather on the day of the event. The backend first calls the
geocoding API (city → coordinates), then the forecast API, with a timeout; if the API is unavailable the user sees
a friendly message and the rest of the application keeps working (`backend/services/OpenMeteoService.php`).

## Running locally
1. Import the database: `mysql -u root -p < database/campusevents.sql` (or phpMyAdmin → Import).
2. Create the configuration: `cp backend/config/config.example.php backend/config/config.php` and set the
   database password and a long random `JWT_SECRET`.
3. Install dependencies: `cd backend && composer install`
4. Start: `php -S localhost:8000 server.php` in the project root, open <http://localhost:8000/frontend/>
   (XAMPP: copy the project to `htdocs` and open `http://localhost/<folder>/frontend/`).
5. Tests: `cd backend && composer test` (unit) and `composer test:api` (API, server must run).

Or with Docker: `cp .env.example .env && docker compose up -d --build` → <http://localhost:8080>.

## Logs
`backend/logs/info.log` (every request, logins, registrations, external API calls) and
`backend/logs/error.log` (exceptions, failed logins, 401/403, external API failures).
