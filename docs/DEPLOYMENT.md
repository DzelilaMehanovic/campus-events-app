# Deploying CampusEvents

A finished deployment means: the app is **publicly available**, the **database is hosted** and connected,
and the **external API works** on the deployed app. The live link and test accounts go into the README.

Pick ONE of the options below. All of them use **environment variables** for secrets
(`DB_*`, `JWT_SECRET`) – `config.php` is never committed.

---

## Option A – a VPS with Docker Compose (DigitalOcean droplet, free credit in the GitHub Student Pack)

1. Create an Ubuntu droplet, add your SSH key, then on the server:
   ```bash
   curl -fsSL https://get.docker.com | sh
   git clone https://github.com/<you>/<project>.git ~/campusevents && cd ~/campusevents
   cp .env.example .env && nano .env          # real DB password + long random JWT secret
   docker compose up -d --build
   ```
2. Open `http://<droplet-ip>:8080`. The database is created from `database/campusevents.sql` on the first start.
3. **Domain + HTTPS:** point a domain (Namecheap / name.com from the Student Pack) to the droplet and put
   [Caddy](https://caddyserver.com) in front – it gets a free Let's Encrypt certificate automatically:
   ```
   campusevents.example.com {
       reverse_proxy localhost:8080
   }
   ```
4. **Continuous deployment:** in GitHub → *Settings → Secrets and variables → Actions* add
   variable `DEPLOY_HOST`, secrets `DEPLOY_USER` and `DEPLOY_SSH_KEY`. Every push to `main` that passes
   the tests now runs the `deploy` job in `.github/workflows/ci.yml` (`git pull` + `docker compose up -d --build`).

## Option B – a PaaS that builds the Dockerfile (DigitalOcean App Platform, Render, Railway…)

1. Create a managed MySQL database and import `database/campusevents.sql` (e.g. with MySQL Workbench).
2. Create a web service from your GitHub repository – it detects the `Dockerfile`.
3. Set the environment variables `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`.
   Enable *auto deploy on push*.

## Option C – classic shared hosting (Apache + PHP + phpMyAdmin)

1. Import `database/campusevents.sql` in phpMyAdmin (remove the `CREATE DATABASE`/`USE` lines if you may not create databases).
2. Run `composer install --no-dev` locally and upload `frontend/` and `backend/` (with `vendor/`) via FTP.
3. Create `backend/config/config.php` **on the server** with the hosting's database credentials.
4. Make sure `backend/logs/` is writable.

---

## After deploying – checklist
- [ ] `https://<domain>/frontend/` loads, login works for every test account
- [ ] Swagger: `https://<domain>/backend/public/v1/docs/` – the server URL points to the live API
- [ ] Weather planner works (outgoing HTTPS from the server is allowed)
- [ ] Event dates show "upcoming" correctly – PHP and MySQL use the same time zone (`Europe/Sarajevo`)
- [ ] `backend/logs/info.log` gets new lines (`docker compose exec app tail backend/logs/info.log`)
- [ ] `config.php` / `.env` are **not** in the repository
- [ ] README: live link, Swagger link, test accounts
