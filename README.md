# CourtVision 🏀

[![CI](https://github.com/rgt219/courtvision/actions/workflows/ci.yml/badge.svg)](https://github.com/rgt219/courtvision/actions/workflows/ci.yml)

**Live at [courtvision.live](https://courtvision.live)**

NBA stats with Basketball Reference depth and a broadcast-style UI: tonight's games, box scores, league leaders, player and team pages, and impact metrics (PER, BPM, VORP) worked out from every box score of the season.

**Stack:** Java 25 · Spring Boot 4 · Angular 22 with server-side rendering · Node.js (Express) · MySQL 8.4 · Docker · AWS (CloudFront, Certificate Manager, ECS Fargate, Application Load Balancer, RDS, ECR, Secrets Manager, EventBridge Scheduler, CloudWatch) · GitHub Actions · Prometheus · Grafana

**Coming next:** live games with Kafka, Node.js and DynamoDB, and AI features with Amazon Bedrock. See [Status](#status).

## What it does

- **Home page:** last night's results, tonight's games and the next game night; a spotlight on three players; live "races" for the league leaders.
- **Scoreboard and box scores:** any date, with four factors, scoring mix and full player lines.
- **Leaders:** nine stat races and a sortable table for every stat, with minimums so small samples don't top the list.
- **Players:** search, season averages, advanced stats, impact tiers and a game log.
- **Teams:** all 30, with records, ratings, rosters and schedules.
- **History:** every box score since 1979-80, the start of the three-point era, loaded once by a backfill.
- **Always current:** a job loads last night's games every morning, and the season shown comes from the data, so it rolls over on opening night with no code change.
- **Search-friendly:** pages are rendered on the server, with titles, descriptions, link previews, structured data, a sitemap and real 404s.

## Architecture

```mermaid
flowchart LR
    U[Browser] -- "https://courtvision.live" --> CF[CloudFront<br/>HTTPS, caches .js and .css]
    CF --> ALB[Application Load Balancer<br/>only CloudFront, only courtvision.live]
    ALB -- "/api/*" --> API[stats-api<br/>Spring Boot]
    ALB -- everything else --> WEB[web<br/>Angular SSR on Node]
    WEB -- "/api (server-side rendering)" --> CF
    API --> DB[(RDS MySQL)]
    S[EventBridge Scheduler<br/>6:30 AM New York] --> J[ingest task<br/>same image, ingest profile]
    J --> BDL[balldontlie API]
    J --> DB
```

- **stats-api** (`services/stats-api`) serves the REST API under `/api/v1` and owns the database schema (Flyway migrations).
- **web** (`web`) is the Angular app. Its Express server renders each page, proxies `/api` and serves `robots.txt` and the sitemap.
- **Ingestion** is the API's own image started with the `ingest` profile: it loads the last three days from [balldontlie](https://www.balldontlie.io), writes with upserts so re-runs are safe, and exits. Why ingest instead of proxying the vendor: [ADR-001](docs/adr/0001-ingest-vendor-data-instead-of-proxying.md).
- **On AWS** visitors reach CloudFront over HTTPS (a free AWS Certificate Manager certificate; DNS at Cloudflare). CloudFront forwards to one load balancer that accepts only CloudFront's addresses and only the `courtvision.live` host name; anything else gets a 404. Both services run on ECS Fargate, each security group only accepts the layer in front of it, and secrets come from Secrets Manager.

## API

| Endpoint | What it returns |
| --- | --- |
| `GET /api/v1/home` | Last, current and next game nights, spotlight players, season facts |
| `GET /api/v1/season` | The current season, from the data (`{"season":2026,"label":"2026-27"}`) |
| `GET /api/v1/games` | Games by date, a game, and its box score |
| `GET /api/v1/leaders` | League leaders for a stat |
| `GET /api/v1/players` | Search, a player, season averages, advanced stats, impact, game log |
| `GET /api/v1/teams` | Teams, a team's record, roster, schedule and ratings |

Swagger UI documents every endpoint at `/swagger-ui.html` when the API runs locally.

## Run it locally

You need Docker Desktop, Java 25 and Node.js 22 or later, plus a [balldontlie](https://www.balldontlie.io) API key. Box scores need a paid plan.

1. Copy `.env.example` to `.env` and fill it in. `.env` is git-ignored; never commit it.
2. Start MySQL (and Prometheus and Grafana, if you want metrics):
   ```powershell
   docker compose up -d mysql
   ```
3. Run the API (Flyway creates the tables):
   ```powershell
   cd services\stats-api
   .\mvnw spring-boot:run
   ```
4. Load data, in a second window. `days-back=0` loads the whole season; `3` loads the last three days:
   ```powershell
   cd services\stats-api
   .\mvnw spring-boot:run "-Dspring-boot.run.profiles=ingest" `
       "-Dspring-boot.run.arguments=--courtvision.ingestion.days-back=0"
   ```
5. Run the web app at http://localhost:4200 (it proxies `/api` to port 8080):
   ```powershell
   cd web
   npm install
   npm start
   ```

**Or run everything in containers:** `docker compose --profile app up -d --build`, then open http://localhost:8081.

| Local service | Address |
| --- | --- |
| Web app (`npm start`) | http://localhost:4200 |
| Web app (containers) | http://localhost:8081 |
| API | http://localhost:8080 (containers: 8090) |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3000 |

**Tests:** `.\mvnw test` in `services\stats-api` (uses Testcontainers, so Docker must be running), and `npm test` in `web`. GitHub Actions runs both on every push and pull request.

## Deploy to AWS

**Every push to `main` deploys itself.** The GitHub Actions workflow (`.github/workflows/ci.yml`) runs the API and web tests; when both pass, it signs in to AWS with OpenID Connect (a short-lived role, no stored keys), then runs the same two scripts you would: `push-images.ps1` and `deploy.ps1`. ECS rolls back by itself if the new tasks fail their health checks.

The scripts in `infra/aws` and `scripts` are PowerShell and use the AWS CLI, so they also run by hand:

| Script | Does |
| --- | --- |
| `infra/aws/github-oidc.ps1` | Lets GitHub Actions deploy: trusts GitHub's identity provider and creates the deploy role (once) |
| `scripts/push-images.ps1` | Builds both images and pushes them to ECR, tagged with the commit |
| `infra/aws/deploy.ps1` | Registers the task definitions, creates or updates both services, points the daily schedule at the new revision |
| `infra/aws/run-ingest.ps1` | Runs the ingestion job once now (`-DaysBack 0` for a full season; `-FromSeason 1979 -ToSeason 2024` for past seasons) |
| `infra/aws/schedule.ps1` | Creates or updates the daily 6:30 AM ingestion schedule |
| `infra/aws/pause.ps1` / `resume.ps1` | Stops or restarts the services, the database and the schedule to save money |
| `infra/aws/cdn.ps1` | Creates the CloudFront distribution for the domain (once) |
| `infra/aws/alb-host-rules.ps1` | Load balancer rules: www redirects, the domain goes to the API and web, anything else gets a 404 |

The one-time setup (security groups, roles, load balancer, database, secrets, certificate, DNS) is written up step by step in the Phase 4 guides in `docs/guides`.

## Repository layout

```
services/stats-api   Spring Boot API, ingestion profile, Flyway migrations
services/ingestion, game-simulator, live-gateway, ai-service
                     Reserved for Phase 2 (live games) and Phase 5 (AI)
web                  Angular 22 app with SSR (Express server in src/server.ts)
infra/aws            Task definitions, IAM policies, deploy and schedule scripts
.github/workflows    CI/CD: tests on every push, deploys main to AWS
infra/prometheus, infra/grafana
                     Metrics scraping and a provisioned Grafana dashboard
scripts              Image push, database copy to RDS, load generator
docs                 Roadmap, architecture decisions, guides, learning notes
```

## Status

| Phase | |
| --- | --- |
| 0. Foundations: toolchain, repo, Docker Compose | ✅ |
| 1. Stats API: schema, ingestion, REST API, advanced and impact stats, tests | ✅ |
| 3. Front end: Angular pages, home page, SSR and SEO, metrics | ✅ |
| 4. AWS: containers, ECR, RDS, ECS Fargate, daily ingestion, HTTPS on courtvision.live, CI/CD with GitHub Actions | 🟡 An installable phone app and monitoring are next |
| 2. Live games: Kafka, a Node.js gateway, DynamoDB | ⬜ |
| 5. AI features with Amazon Bedrock | ⬜ |

Phases run in this order on purpose: the site goes live before live games are added. Details and decisions: [docs/ROADMAP.md](docs/ROADMAP.md).

## Data

Game and player data comes from the [balldontlie](https://www.balldontlie.io) API. CourtVision isn't affiliated with the NBA or its teams, and uses no league or team logos.
