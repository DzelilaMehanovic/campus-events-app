# Week 13 – CI/CD: Continuous Integration and Continuous Delivery/Deployment

> Builds on **week 12**. New: an automated CI/CD pipeline, Docker images and a deployment guide.

## Learning goals
- **CI:** every push is automatically checked – syntax, unit tests, API tests against a real MySQL.
- **CD:** every green push to `main` is automatically deployed.
- Package the application with **Docker** so it runs the same on a laptop, in CI and on the server.
- Configure an application through **environment variables** – secrets never live in Git.
- Know the deployment options and the post-deployment checklist.

## The pipeline (`.github/workflows/ci.yml`)
```
push / PR ─► test        composer install · php -l on every file · PHPUnit unit suite
          ─► frontend    node --check on every JS file
          ─► api-tests   MySQL service · import campusevents.sql · php -S · PHPUnit api suite · newman   (needs: test)
          ─► deploy      ssh to the server · git pull · docker compose up -d --build     (main only, needs: all)
```
> GitHub only runs workflows from `.github/workflows` in the **repository root**. In this course repository
> the file sits inside the week folder – in your project (frontend/ and backend/ in the root) it works as is.

## What's new since week 12
| Path | Change |
|------|--------|
| `.github/workflows/ci.yml` | **New** – CI/CD pipeline described above |
| `Dockerfile` | **New** – Apache + PHP 8.3 image with frontend and backend, production `composer install` |
| `docker-compose.yml` | **New** – app + MySQL; database created from `database/campusevents.sql` |
| `.env.example`, `.dockerignore`, `docker/index.html` | **New** – variables template, keep secrets/vendor out of the image, redirect `/` → `/frontend/` |
| `backend/middleware/CorsMiddleware.php` | **New** – only needed when frontend and backend are on different domains |
| `backend/config/config.example.php` | + `CORS_ALLOWED_ORIGINS` |
| `frontend/js/config.js` | + `API_URL_OVERRIDE` for a separately hosted frontend |
| `docs/DEPLOYMENT.md` | **New** – VPS + Docker Compose, PaaS, shared hosting, checklist |
| `PROJECT_README.md` | **New** – example of the README required for the project |
| `.gitignore` | + `.env` |

## How to run
Set up once (if not done in an earlier week):
```bash
mysql -u root -p < database/campusevents.sql                       # or phpMyAdmin → Import
cp backend/config/config.example.php backend/config/config.php     # set your DB password / JWT secret
cd backend && composer install && cd ..
```

### Option A – PHP built-in server (`localhost:8000`)
Run from the `week-13` folder:
```bash
php -S localhost:8000 server.php
```
| What | URL |
|------|-----|
| App | <http://localhost:8000/frontend/> |
| API | <http://localhost:8000/backend/> (e.g. <http://localhost:8000/backend/events>) |
| Swagger docs | <http://localhost:8000/backend/public/v1/docs/> |

### Option B – XAMPP / WAMP / MAMP (Apache)
Copy (or symlink) the project into the web root – `htdocs` (XAMPP/MAMP) or `www` (WAMP) – start Apache + MySQL
and open it under `http://localhost/<your-project-folder>/...`. `server.php` is **not** used here –
`backend/.htaccess` routes the requests to FlightPHP instead.

For example, with `campus-events-app` copied into `htdocs`:
| What | URL |
|------|-----|
| App | <http://localhost/campus-events-app/week-13/frontend/> |
| API | <http://localhost/campus-events-app/week-13/backend/> (e.g. `.../backend/events`) |
| Swagger docs | <http://localhost/campus-events-app/week-13/backend/public/v1/docs/> |

Apache needs `mod_rewrite` enabled and `AllowOverride All` for the folder (the default in XAMPP), otherwise
every API call except `/backend/` returns 404. MAMP uses port 8888 by default: `http://localhost:8888/<your-project-folder>/...`.

### Option C – Docker Compose (`localhost:8080`)
Everything in containers – no local PHP/MySQL needed. Run from the `week-13` folder:
```bash
cp .env.example .env                # set real passwords
docker compose up -d --build
docker compose logs -f app
docker compose exec app tail -f backend/logs/info.log
docker compose exec db mysql -uroot -p campusevents
docker compose down                 # add -v to delete the database volume
```
| What | URL |
|------|-----|
| App | <http://localhost:8080> (redirects to `/frontend/`) |
| API | <http://localhost:8080/backend/> |
| Swagger docs | <http://localhost:8080/backend/public/v1/docs/> |

### Log in
Log in as `admin@campusevents.ba` / `Admin123!` and as `lana@campusevents.ba` / `Student123!` in a second (private) window.

## Where secrets live
| Where | How |
|-------|-----|
| Local (PHP / XAMPP) | `backend/config/config.php` (not committed) |
| Local (Docker) | `.env` (not committed) |
| CI | **GitHub Secrets** |
| Server | environment variables |

`Config::get_env()` reads the environment variable first and falls back to the value written in `config.php`, so the same code works everywhere.
Deployment options and the post-deployment checklist: [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).
