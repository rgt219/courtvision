# CourtVision roadmap

The single source of truth for what's built, what's next and what's owed. Read it at the start of every task; tick items off at the end of one. If something isn't here, it isn't planned.

**Goal:** a modern, intuitive NBA stats app (Basketball Reference, but beautiful) that impresses recruiters, NBA fans and general users, built on the stack of the Disney Merchandise & Publishing engineering role: Java, Spring, Angular, Node.js, AWS, MySQL/Aurora, DynamoDB, Kafka, LLMs.

**Legend:** ✅ done · 🟡 in progress · ⬜ not started · 🔁 changed from the original plan

---

## Phase 0: Foundations ✅

- ✅ T1 Install the toolchain
- ✅ T2 Create the repo
- ✅ T3 Local infrastructure with Docker Compose (MySQL, Kafka, DynamoDB Local, Grafana)
- ✅ T4 API key and the first ADR

## Phase 1: The stats API (Spring Boot) ✅

- ✅ T1 Create the stats-api service
- ✅ T2 Database schema and Flyway migrations
- ✅ T3 JPA entities and repositories
- ✅ T4 The balldontlie API client
- ✅ T5 Ingest teams and players
- ✅ T6 Ingest a season of games
- ✅ T7 The REST API
- ✅ T8 Errors, validation and Swagger
- ✅ T9 Testing with JUnit, Mockito and Testcontainers
- ✅ T10A Ingest box scores
- ✅ T10B Season averages and advanced stats
- ✅ T10C Team-context stats
- ✅ T10D PER, BPM and VORP

## Phase 3: The front end (Angular) ✅

Done out of order on purpose: the UI before live games, so there's something to show.

- ✅ T0 Angular foundations for Spring developers
- ✅ T1 The shell and the teams page
- ✅ T2 The team page
- ✅ T3A Player search
- ✅ T3B The player page
- ✅ T3C Team page tabs
- ✅ T4 Scoreboard and box scores
- ✅ T5 Leaderboards
- ✅ T6 Polish (no guide)
- ✅ **T7 The home page** 🔁 *added Dec 15* · built Dec 15 (B2 races board and broadcast header added after the first pass)
  - Also switches the app to the 2026-27 season: `Seasons.CURRENT` / `DEFAULT_SEASON` = 2026, one place each
  - Direction chosen (Dec 15): **B2 · Broadcast, refined** on the design canvas "CourtVision home page directions": game strip with Last night / Tonight / Tomorrow tabs, rotating spotlight (3 slides, progress bars, pause), four quick links, races with stat tabs, "Did you know" facts, "Behind the broadcast" footer
  - Real data only: last night's top performance, the night's finals, leader races, one plain-English insight, a "How it's built" section for engineers
  - No NBA or team logos, player photos or league branding
- ✅ **T8 Server-side rendering and SEO** 🔁 *added Dec 15* · done Dec 15
  - Angular SSR with hybrid rendering: prerender pages that rarely change, render the rest per request
  - Per-page titles and descriptions, Open Graph and Twitter cards (link previews), canonical URLs
  - Structured data (JSON-LD: SportsEvent, Person, SportsTeam), a sitemap and robots.txt
  - Make the existing pages safe to run on a server (no browser-only code at load time); HTTP transfer cache so pages don't fetch twice
- ✅ **T9 Metrics with Prometheus and Grafana** 🔁 *added Dec 15* · done Dec 15
  - Actuator moves to management port 8082 (never public)
  - Spring Boot Actuator + Micrometer (`/actuator/prometheus`); a Prometheus container in `compose.yaml` that scrapes it
  - Grafana data source and dashboards saved in the repo (provisioning files), so `docker compose up` brings them back
  - Panels: requests per second, response time (p50/p95/p99) and errors per endpoint; JVM memory; HikariCP connection pool; ingestion pages, lines saved and lines skipped
  - Later: Kafka consumer lag and live-update latency (Phase 2); CloudWatch as a second data source (Phase 4 T8)
- ✅ **Early-season minimums** 🔁 *added Dec 16* · done Dec 16 (no guide)
  - Leaderboard and spotlight minimums grow with the season: 20 games and 500 minutes once teams have played about 29 games, scaled down before that (`Qualifiers`, `SeasonQualifiers`), so the hero and races aren't empty in October and November
  - Every leaders endpoint still accepts an explicit `minGames` / `minMinutes`
- ⬜ **T10 Storylines** 🔁 *added Dec 16*: the home page tells today's stories, like nba.com, from our own data
  - "Last night" headline cards written from box scores (top performance, biggest comeback, closest finish), in our own words
  - "Did you know" draws from a bigger pool of fact types (streaks, milestones, last night's best, close-game records), a few picked each day instead of the same four season records
  - The spotlight can rotate in storylines (a hot streak, last night's best game) beside the scorer, all-rounder and rim protector
  - Injury report from balldontlie's injuries endpoint (included in the GOAT plan), loaded by the daily job
  - "Coming up": upcoming dates (All-Star weekend, NBA Cup, trade deadline) kept in a small file in the repo, plus marquee matchups from the schedule
  - **Game preview** for games that haven't started: records, last-10 form, team ratings side by side, each team's top players, earlier meetings; then every game strip card links to its own game page
  - Outside news headlines (headline plus link to the source, from a publisher's RSS feed whose terms allow it) last, if at all

## Phase 4: AWS 🟡

- ✅ T1 Containerize the app (Docker images, compose profile `app`)
- ✅ T2 A safe AWS account and ECR (Free plan, admin IAM user, budget, `aws login`, image push script)
- ✅ T3 The database on RDS (data copied, locked down, committed Dec 15)
- ✅ T4 The API **and the SSR web server** on ECS Fargate behind a load balancer 🔁 *was the API only; with SSR the site is a Node server, not static files* · live Dec 16
  - Load balancer health checks use the management port 8082 (`/actuator/health`); only 8080 is routed publicly
- 🟡 **T5 Daily ingestion and the current season** 🔁 *moved up Dec 15: the live site must never freeze on launch day* · guide written Dec 16
  - EventBridge Scheduler runs the `courtvision-ingest` ECS task at 6:30 AM New York time (`infra\aws\schedule.ps1`); `run-ingest.ps1` runs it by hand (`-DaysBack 0` for a full season)
  - Daily runs load the last 3 days of games and box scores plus the next 7 days' schedule (`courtvision.ingestion.days-back`), written with upserts
  - The ingest profile exits: no web server (`application-ingest.yaml`), and the runner calls `SpringApplication.exit`
  - The balldontlie key lives in Secrets Manager (`courtvision/balldontlie`)
  - Season from the data: ingestion uses `Seasons.forDate` (new season from August 1); the site shows the season of the newest game on or before today (`CurrentSeason`, `GET /api/v1/season`), read by Angular at start-up
  - The impact cache is emptied hourly so new games show up
  - 🔁 The job's metrics and a failure alarm moved to T8
- 🟡 T6 CloudFront, HTTPS and a domain name (guide written Dec 16: `cdn.ps1`, `alb-host-rules.ps1`, prefix-list lockdown, proto fix in `server.ts`) 🔁 *was "site on S3 and CloudFront"*
  - Domain: **`courtvision.live`** (Dec 16; `courtvision.app` was taken), bought at **Cloudflare Registrar** (Route 53 can't register domains on the AWS Free plan)
  - Cloudflare Registrar domains must use Cloudflare's DNS, so DNS records live in Cloudflare, not Route 53: the certificate's validation record and `courtvision.live` → CloudFront are added there, with Cloudflare's proxy **off** (DNS only) so CloudFront serves HTTPS
  - Load balancer answers requests whose Host isn't the site with a 404 (stops bot scans of the raw IP reaching the containers and logs)
  - Add the domain to `security.allowedHosts` in `web/angular.json`; `app.set('trust proxy', true)` in `server.ts` so URLs say https behind the load balancer
  - Then check previews and structured data with public tools (Google Rich Results Test, a link-preview checker)
  - Then add the live URL to the README
- ⬜ **T6b Install it on a phone (PWA)** 🔁 *added Dec 16; needs T6's HTTPS*
  - A web app manifest (name, icons 192 and 512 px, theme color, opens full screen without browser bars), so Android offers "Install app" and iPhone opens it full screen from the home screen
  - `ng add @angular/pwa`: a service worker that caches the app shell so it opens instantly and shows the last-loaded page offline; check it works with SSR and never caches `/api` answers for long
  - Test on a real phone; a note in the README ("open it on your phone and install it")
  - Later, with Phase 2: push notifications for close games
- ⬜ T7 CI/CD with GitHub Actions: test, build, push, deploy on every push to `main`; AWS sign-in with OIDC, no stored keys
- ⬜ T8 Monitoring and costs (includes a teardown script that also deletes and recreates the load balancer): an alarm when the ingest task exits non-zero or doesn't run, the job's lines saved/skipped as CloudWatch metrics, CloudWatch alarms, a dashboard, one-command stop and teardown; local Grafana reads CloudWatch too (no Amazon Managed Grafana: about $9 a month per user, not worth it here)
- 🔁 Refresh RDS with the 2026-27 data: replaced by T5's first full-season run (`run-ingest.ps1 -DaysBack 0`); the daily job keeps it current

## Phase 2: Live games (Kafka, Node.js, DynamoDB) ⬜

After Phase 4, so the new services join an existing pipeline.

Each service has its own folder under `services/` (created in Phase 0 T2, still empty):

| Folder | Job |
| --- | --- |
| `services/ingestion` | Node.js. Polls balldontlie for live scores during games and publishes each update to Kafka |
| `services/game-simulator` | Replays a finished game as live Kafka events (same message format), so live updates can be shown any time, not only on game nights |
| `services/live-gateway` | Node.js. Consumes Kafka, keeps each game's live state in DynamoDB (one key per game, TTL after the final), pushes scores to browsers over WebSockets |

- ⬜ T1 The event format: one Kafka topic for game updates, a versioned JSON message, a decision record (ADR)
- ⬜ T2 `game-simulator`: replay a box score as events
- ⬜ T3 `live-gateway`: Kafka → DynamoDB → WebSockets
- ⬜ T4 Live scores in Angular: the games strip, scoreboard and game preview (T10) update without refreshing; a preview becomes the live box score at tip-off
- ⬜ T5 `ingestion`: real live scores from balldontlie, same events as the simulator
- ⬜ T6 Spring consumes final scores, so finished games and stats refresh without waiting for the daily job
- ⬜ T7 Deploy to AWS (MSK Serverless or another Kafka option chosen on cost, DynamoDB, ECS) and add Kafka lag to Grafana

## Phase 5: AI features ⬜

Lives in `services/ai-service`.

- ⬜ Plain-English game recaps from a box score, with an LLM on Amazon Bedrock; they replace T10's template headlines on the home page
- ⬜ Stat questions in plain English ("Who leads the league in blocks?"): the model calls the stats API as tools, never queries the database directly
- ⬜ Guardrails and costs: answers cite the numbers they used, a request limit, a monthly spending cap

## Before sharing the link with recruiters

- 🟡 README: pitch, architecture diagram, stack, API, how to run and deploy done Dec 16; still needs a screenshot or short GIF at the top (`docs/images/home.png`) and the live URL (after T6)
- ⬜ Daily ingestion running on AWS, and the season read from the data (Phase 4 T5)
- ⬜ CI badge (Phase 4 T7)
- ⬜ Live URL on the resume and LinkedIn (after Phase 4 T6)

---

## Guides owed

Every guide comes in two editions: the workbook (`docs/guides`) and a reader edition (`docs/guides/reader`). Reader editions exist for Phase 3 T7 to T9 and Phase 4 T1 to T5 only.

- ⬜ Reader editions for Phase 0 (4 guides)
- ⬜ Reader editions for Phase 1 (13 guides)
- ⬜ Reader editions for Phase 3 (8 guides): do these first
- ⬜ Reader editions for CW1 SQL and CW2 Angular (questions with answers underneath)
- ⬜ Phase 4 T3 guide fixes: the security group's new place in the RDS console, the "public access" check, error 111 vs 110, the copy script's split lines
- ⬜ All guides from now on: no code line long enough to wrap in the PDF (split with backticks instead)

### How every guide is written (from Dec 16)

- Whole files, never snippets with `// ...` gaps; in a file that changes, the new or changed lines are highlighted (worked out against the repo's current file)
- Every spec lists all it needs: fields, parameters, imports, and where each piece goes
- Nothing is used before the step that writes it
- Long or indentation-sensitive given files go straight into the repo
- Both editions (workbook and reader) are updated together, every time
- Every task that changes code ends with the full ship sequence: `git push`, then `push-images.ps1`, then `deploy.ps1`, with what each one does
- Current framework APIs only (e.g. no `withFetch()` since Angular 22)
- Scripts that wait on AWS poll the status themselves; AWS's own waiters give up after 10 minutes
- Settings that depend on a paid plan say what to use on each plan (e.g. balldontlie requests per minute: 300 on GOAT, 50 on ALL-STAR, 4 on free)

## Learning

- ⬜ CW2 Angular workbook: W7 clamp walk-through, then concepts 8 to 10
- ⬜ Review sets for the 🔴 items: SQL 4.2, 5.1, W8; Angular 2.2, W5

## Loose ends

- ⬜ Delete the empty `web/src/app/features/player` folder
- ⬜ True-shooting minimum shot volume: applied to the leaders cards, not yet to the full table
- ⬜ Delete `%USERPROFILE%\.aws\credentials.old` once sure the old key isn't needed
- ⬜ Rotate the balldontlie API key (it was pasted in a chat once)
- ⬜ Task 6's visual pass across every page (animations, loading states, phones)
- ⬜ Global search in the header (players and teams, `/` shortcut): cut from the B2 design for now
- ⬜ Make the GitHub repo public before recruiters see the footer's "How it's built" link
- ⬜ Player photos and team logos: no affordable licensed source for a personal site (Dec 16: SportsDataIO and Sportradar are quote-only business licenses; balldontlie has no images). Options if revisited: broadcast-style player tiles (initials, number, team colors), or Wikimedia Commons photos with credits

## Decisions log

| Date | Decision |
| --- | --- |
| Nov 2026 | Ingest vendor data instead of proxying it (ADR-001) |
| Dec 2026 | Phase 3 (UI) before Phase 2 (live games); Phase 4 (AWS) before Phase 2 |
| Dec 2026 | Angular guides in workbook format from Phase 3 T3C |
| Dec 14 | AWS: Free plan, admin IAM user + `aws login`, no Organizations (it would end the credits) |
| Dec 14 | RDS MySQL in the default VPC, not DynamoDB, for the stats (relational, flexible queries); DynamoDB for live games |
| Dec 15 | Add a home page (Phase 3 T7) and SSR + SEO (Phase 3 T8) before deploying |
| Dec 15 | Move to the 2026-27 season now; the season year lives in one constant (`Seasons.CURRENT`, `DEFAULT_SEASON`) |
| Dec 15 | Grafana gets a task: Prometheus + Grafana locally (Phase 3 T9), CloudWatch on AWS (Phase 4 T8) |
| Dec 15 | Service folders: `ingestion`, `game-simulator`, `live-gateway` in Phase 2; `ai-service` in Phase 5 |
| Dec 15 | Daily ingestion and season-from-data become Phase 4 T5, required before the link is shared |
| Dec 15 | Home page gets its own endpoint (`GET /api/v1/home`); the races reuse `/leaders` |
| Dec 15 | Home page direction: B2 (broadcast style, built around attention research: few choices, time cues, progress, user-controlled motion, no dark patterns) |
| Dec 16 | Daily ingestion is a scheduled ECS task from the API's image (ingest profile), not `@Scheduled` in the API or a Lambda |
| Dec 16 | Daily runs load a rolling 3-day window with upserts instead of tracking the last run |
| Dec 16 | The site's season is the newest game's season (switches on opening night); ingestion's season switches August 1 |
| Dec 16 | Leaderboard minimums scale with games played (full 20 games / 500 minutes from about 29 team games) |
| Dec 16 | No NBA photos or logos: licensed sources are business-priced; storylines and recaps come from our own data |
| Dec 16 | Favicon: the header's orange ball (SVG, ICO and Apple touch icon) |
| Dec 16 | Phones get an installable web app (PWA, Phase 4 T6b) instead of app-store apps |
| Dec 16 | Domain: `courtvision.live` (`courtvision.app` was taken; `.live` fits tonight's games and Phase 2's live scores) |
| Dec 16 | Domain bought at Cloudflare Registrar and its DNS kept in Cloudflare (stays on the AWS Free plan); CloudFront and the certificate stay on AWS |
