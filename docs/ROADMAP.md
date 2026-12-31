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
- ✅ **T7 The home page** 🔁 _added Dec 15_ · built Dec 15 (B2 races board and broadcast header added after the first pass)
  - Also switches the app to the 2026-27 season: `Seasons.CURRENT` / `DEFAULT_SEASON` = 2026, one place each
  - Direction chosen (Dec 15): **B2 · Broadcast, refined** on the design canvas "CourtVision home page directions": game strip with Last night / Tonight / Tomorrow tabs, rotating spotlight (3 slides, progress bars, pause), four quick links, races with stat tabs, "Did you know" facts, "Behind the broadcast" footer
  - Real data only: last night's top performance, the night's finals, leader races, one plain-English insight, a "How it's built" section for engineers
  - No NBA or team logos, player photos or league branding
- ✅ **T8 Server-side rendering and SEO** 🔁 _added Dec 15_ · done Dec 15
  - Angular SSR with hybrid rendering: prerender pages that rarely change, render the rest per request
  - Per-page titles and descriptions, Open Graph and Twitter cards (link previews), canonical URLs
  - Structured data (JSON-LD: SportsEvent, Person, SportsTeam), a sitemap and robots.txt
  - Make the existing pages safe to run on a server (no browser-only code at load time); HTTP transfer cache so pages don't fetch twice
- ✅ **T9 Metrics with Prometheus and Grafana** 🔁 _added Dec 15_ · done Dec 15
  - Actuator moves to management port 8082 (never public)
  - Spring Boot Actuator + Micrometer (`/actuator/prometheus`); a Prometheus container in `compose.yaml` that scrapes it
  - Grafana data source and dashboards saved in the repo (provisioning files), so `docker compose up` brings them back
  - Panels: requests per second, response time (p50/p95/p99) and errors per endpoint; JVM memory; HikariCP connection pool; ingestion pages, lines saved and lines skipped
  - Later: Kafka consumer lag and live-update latency (Phase 2); CloudWatch as a second data source (Phase 4 T8)
- ✅ **Early-season minimums** 🔁 _added Dec 16_ · done Dec 16 (no guide)
  - Leaderboard and spotlight minimums grow with the season: 20 games and 500 minutes once teams have played about 29 games, scaled down before that (`Qualifiers`, `SeasonQualifiers`), so the hero and races aren't empty in October and November
  - Every leaders endpoint still accepts an explicit `minGames` / `minMinutes`
- ⬜ **T10 Storylines** 🔁 _added Dec 16_: the home page tells today's stories, like nba.com, from our own data
  - "Last night" headline cards written from box scores (top performance, biggest comeback, closest finish), in our own words
  - "Did you know" draws from a bigger pool of fact types (streaks, milestones, last night's best, close-game records), a few picked each day instead of the same four season records
  - The spotlight can rotate in storylines (a hot streak, last night's best game) beside the scorer, all-rounder and rim protector
  - Injury report from balldontlie's injuries endpoint (included in the GOAT plan), loaded by the daily job
  - "Coming up": upcoming dates (All-Star weekend, NBA Cup, trade deadline) kept in a small file in the repo, plus marquee matchups from the schedule
  - **Game preview** for games that haven't started: records, last-10 form, team ratings side by side, each team's top players, earlier meetings; then every game strip card links to its own game page
  - Outside news headlines (headline plus link to the source, from a publisher's RSS feed whose terms allow it) last, if at all

## Phase 3B: Deeper stats, StatMuse-style ⬜ 🔁 _added Dec 16, from a fan's feedback_

StatMuse-level depth from our own database. Starts after Phase 4 T7; T1 and T2 first, because head-to-head needs history and was the first thing a real fan asked for. Everything stays on balldontlie's GOAT plan, which already covers history back to 1946, play-by-play, shot charts and win probabilities.

- ✅ **T1 History backfill**: box scores for past seasons, not just 2025-26 and 2026-27 · guide written Dec 16, done on AWS (1979-80 to 2024-25)
  - The ingestion runner gets a season-range mode (`from-season`, `to-season`; `SeasonRange`, newest first), run once as an ECS task: `run-ingest.ps1 -FromSeason 1979 -ToSeason 2024 -RequestsPerMinute 500`, about an hour
  - Retries for balldontlie 5xx and timeouts (429s already); upserts make re-runs safe
  - 1979-80 to 2024-25: 46 seasons, about 1.2 million box-score lines; pilot 1979 locally, snapshot RDS first, check Larry Bird's 1979-80 line and before/after timings
  - 🔁 Season pickers and career totals moved to T3
- ✅ **T1b Fast first visit: warm and refresh the impact cache** 🔁 _added Dec 17_ · guide written Dec 17 (`ImpactSeasons.refresh` with `@CachePut`, `ImpactCacheWarmer` replaces `ImpactCacheRefresh`)
  - Today the first visitor after a deploy, and after each hourly cache clear, waits while the API works out the whole season's PER, BPM and VORP (the home spotlight needs VORP); SSR holds the page until it's done
  - Calculate the current season's impact stats at start-up, before the load balancer sends traffic (`ApplicationReadyEvent`; the health check reports ready only after)
  - Every hour, recalculate in the background and swap the result into the cache (`cache.put`) instead of clearing it, so visitors always get the last numbers instantly
  - Measure before and after: `/api/v1/home` right after a deploy and right after the hourly refresh
- ✅ **T2 Head-to-head: a player against a team** ("Jokić vs Knicks") · guide written Dec 17
  - `GET /api/v1/players/{id}/vs/{teamId}`: career averages against that team (games, PTS, REB, AST, shooting, W-L), a row per season, and every game's box-score line, newest first
  - Page `/players/:id/vs/:teamId`, with an opponent picker on the player page and a link from each game-log row; 🔁 the team page's "how players have done against us" list moved to T3 (it needs a list endpoint per team)
  - On the player page's game list: "Next: at TOR · career vs TOR 5 GP, 23.4 PTS, 11.4 REB"
  - Later: team vs team all time, and player vs player in games both played
- ✅ **T3 Player page, deeper** · T3a guide written Dec 17, search added Dec 18, T3b done Dec 28
  - ✅ **T3a Every season**: season pickers on the player, team and leaders pages (`?season=`), career totals and a row per season; the search box finds every player since 1979-80 and understands "bird vs lakers"
  - ✅ **T3b-1 Bio, banner and latest game** · done Dec 28
    - Bio card (position, number, height, weight, experience; no age, because balldontlie has no birth dates), this season vs career cards, latest performance's full line
    - The season's team in the banner 🔁 _added Dec 18_: for a past season, the chip, its link (to that team, that season) and the colors follow the team he played for then; a traded season shows both teams and takes the colors of the one he played the most games for (each career line gets that team's id); the jersey number is hidden for past seasons, because balldontlie only has today's number (the watermark shows the team instead)
  - ✅ **T3b-2 Splits and summary** · done Dec 28
    - Splits tab: home/away, wins/losses, by month, by opponent, by days of rest, vs East/West (`GET /players/{id}/splits`)
    - A plain-English summary paragraph written from the numbers (later replaced by Phase 5's AI writing)
- ✅ **T4 Similar players ("Orbit")**: the five most similar player-seasons since 1979-80, era-adjusted (each stat as a z-score within its season, then a distance), with a radial chart and a "% similar" score; needs T1 · done Dec 29
  - ✅ **T4a The similarity engine** · done Dec 28: `GET /players/{id}/similar`; eight per-game stats (minutes, points, rebounds, assists, steals, blocks, 3PA, TS%) as z-scores within each season; seasons with 10+ games and 12+ minutes a game; one season per other player; cached in memory, refreshed hourly
  - ✅ **T4b The Orbit chart** · done Dec 29: the five matches orbiting his season (closer = more similar), a radar of his z-scores against the match you pick, the stats they share most and least, and a link to each match's season
- ✅ **T5 Game page, deeper** 🔁 _split Dec 30 into three_ · done Dec 30
  - ✅ **T5a The data**: play-by-play, shots and win probability loaded into MySQL by the daily job (a `details` step) from 2025-26 on, plus a one-time backfill; `GET /games/{id}/plays`, `/shots`, `/win-probability` and `/flow` (each team's biggest lead and longest run, lead changes and ties, worked out from the plays)
  - ✅ **T5b The page**: play-by-play with quarter filters and a scoring-plays view, the win probability chart, the shot chart on a half court by quarter
  - ✅ **T5c Comparison and context** · done Dec 30: top performers on the box score page (points, rebounds, assists, threes); the full team comparison in its own `@defer` block (shooting and the box score, points in the paint, fast break, off turnovers and second chance from balldontlie's advanced stats, biggest lead and longest run, lead changes and ties); below the box scores, the standings (East and West side by side, both teams highlighted, "2025-26 final standings" for past seasons), in their own `@defer` block; the same standings card, compact, on the home page (top 10 per conference, "Show all 15"); a `teamstats` ingest step and `team_game_stats` table (Flyway V8), backfilled for 2025-26 and 2026-27, served by `GET /games/{id}/team-stats`; standings worked out in Angular from `/teams` and `/teams/ratings`
  - Play-by-play starts with 2025-26 (balldontlie has none earlier), so older games keep today's box score page
- ✅ **T6 Team and league rankings** 🔁 _split Dec 30 into two; its own page, `/rankings`_ · done Dec 31
  - ✅**T6a Team rankings**: `GET /teams/rankings` (record, net, offensive and defensive rating, pace, points and opponents' points, 3P%, assists, rebounds and turnovers per game); nine boards, each with the top 3 and a strip placing the rest of the league between the worst and the best, and a sortable table of every team and stat
  - ✅ **T6b Trending players**: the biggest jump in Game Score over the last 7 days against the player's season average (2+ games in the week, 10+ in the season), on the rankings page
- 🟡 **T7 Compare** 🔁 _split Dec 31 into two; its own page, `/compare`_: two players or two teams side by side, any seasons, with the better number highlighted in each row (the game preview's season leaders and team stats can use the same rows later)
  - ✅ **T7a Players**: `/compare?p1=…&s1=…&p2=…&s2=…`; a search box per side, a season picker per side (only seasons he played), swap; 15 rows (games and minutes for context, per-game box score, FG/3P/FT/TS%, PER, BPM, VORP); a "Compare" button on the player page; no API change (season averages, impact and career already exist)
  - ✅ **T7b Teams**: two team-seasons on the same page, from `/teams/rankings`
- ✅ **T8 The early years, 1946-47 to 1978-79** 🔁 _added Dec 17_: Wilt, Russell, Oscar and Kareem's first seasons
- ✅ **T8a Counting it right** · done Jan 1: a game counts when it has minutes or any stat
  (the computed `played` column, V9), not only minutes, since many early box scores have none;
  each average is over the games that recorded that stat, minutes and points per 36 over the games
  with minutes, true shooting over the games with shots, and the season averages and career rows
  count those games (`reboundGames`, `assistGames`…); stats from before they were recorded stay
  NULL (`Eras`: steals, blocks and the rebound split 1973-74, turnovers 1977-78, threes 1979-80);
  no PER, BPM or VORP before 1977-78; the season check's missing-stat list skips stats not yet
  recorded; 1946-47 to 1978-79 loaded on AWS
- ⬜ **T8b The pages**: season pickers from 1946-47; "—" and "not recorded before …" notes; a
  mark beside an average from only some of a player's games ("assists recorded in 63 of 71
  games"); minutes shown as "—" where none were kept; similar players (T4) keep comparing from
  1979-80 only
- Not planned: betting odds, player props and predictions (balldontlie GOAT has them, but they'd turn a stats site into a gambling one, and some employers screen for it); cartoon player portraits (likenesses of real people; see the no-photos decision)
- Ties in with: T10's game preview (last 5, injuries, season leaders, team stats, arena) and Phase 5's plain-English stat questions, where T2's endpoint becomes one of the model's tools ("how has Jokić done against the Knicks?")

## Phase 4: AWS 🟡

- ✅ T1 Containerize the app (Docker images, compose profile `app`)
- ✅ T2 A safe AWS account and ECR (Free plan, admin IAM user, budget, `aws login`, image push script)
- ✅ T3 The database on RDS (data copied, locked down, committed Dec 15)
- ✅ T4 The API **and the SSR web server** on ECS Fargate behind a load balancer 🔁 _was the API only; with SSR the site is a Node server, not static files_ · live Dec 16
  - Load balancer health checks use the management port 8082 (`/actuator/health`); only 8080 is routed publicly
- ✅ **T5 Daily ingestion and the current season** 🔁 _moved up Dec 15: the live site must never freeze on launch day_ · done Dec 16
  - EventBridge Scheduler runs the `courtvision-ingest` ECS task at 6:30 AM New York time (`infra\aws\schedule.ps1`); `run-ingest.ps1` runs it by hand (`-DaysBack 0` for a full season)
  - Daily runs load the last 3 days of games and box scores plus the next 7 days' schedule (`courtvision.ingestion.days-back`), written with upserts
  - The ingest profile exits: no web server (`application-ingest.yaml`), and the runner calls `SpringApplication.exit`
  - The balldontlie key lives in Secrets Manager (`courtvision/balldontlie`)
  - Season from the data: ingestion uses `Seasons.forDate` (new season from August 1); the site shows the season of the newest game on or before today (`CurrentSeason`, `GET /api/v1/season`), read by Angular at start-up
  - The impact cache is emptied hourly so new games show up
  - 🔁 The job's metrics and a failure alarm moved to T8
- ✅ T6 CloudFront, HTTPS and a domain name (guide written Dec 16: `cdn.ps1`, `alb-host-rules.ps1`, prefix-list lockdown, proto fix in `server.ts`) 🔁 _was "site on S3 and CloudFront"_ · live at https://courtvision.live
  - Domain: **`courtvision.live`** (Dec 16; `courtvision.app` was taken), bought at **Cloudflare Registrar** (Route 53 can't register domains on the AWS Free plan)
  - Cloudflare Registrar domains must use Cloudflare's DNS, so DNS records live in Cloudflare, not Route 53: the certificate's validation record and `courtvision.live` → CloudFront are added there, with Cloudflare's proxy **off** (DNS only) so CloudFront serves HTTPS
  - Load balancer answers requests whose Host isn't the site with a 404 (stops bot scans of the raw IP reaching the containers and logs)
  - Add the domain to `security.allowedHosts` in `web/angular.json`; `app.set('trust proxy', true)` in `server.ts` so URLs say https behind the load balancer
  - Then check previews and structured data with public tools (Google Rich Results Test, a link-preview checker)
  - Then add the live URL to the README
  - After T7: Pass 3's ship is a `git push`; after Pass 4 (DNS), run the workflow once (Actions → CI → Run workflow) before Pass 5 locks the load balancer, so `SITE_URL` switches to https://courtvision.live
- ⬜ **T6b Install it on a phone (PWA)** 🔁 _added Dec 16; needs T6's HTTPS_
  - A web app manifest (name, icons 192 and 512 px, theme color, opens full screen without browser bars), so Android offers "Install app" and iPhone opens it full screen from the home screen
  - `ng add @angular/pwa`: a service worker that caches the app shell so it opens instantly and shows the last-loaded page offline; check it works with SSR and never caches `/api` answers for long
  - Test on a real phone; a note in the README ("open it on your phone and install it")
  - Later, with Phase 2: push notifications for close games
- ✅ T7 CI/CD with GitHub Actions: test, build, push, deploy on every push to `main`; AWS sign-in with OIDC, no stored keys · done Dec 16
  - `.github/workflows/ci.yml`: API tests (Testcontainers) and web tests + build in parallel; deploy job for `main` only, one at a time; `docs/**` pushes skipped
  - Role `courtvision-github-deploy` (`github-oidc.ps1`): trust only `repo:rgt219/courtvision:ref:refs/heads/main`, least-privilege policy (describes secrets, never reads them); repo variable `AWS_ROLE_ARN`, no secrets
  - `deploy.ps1`: circuit breaker with rollback, polls `rolloutState` up to 20 min and fails on a rollback; `SITE_URL` = the domain once it resolves, else the load balancer; temp files via `GetTempPath()` (Linux runners)
  - Drills skipped in CI only: `ci-test-excludes.txt`, `--exclude "src/app/drills/**"`
  - Later: a ruleset requiring the checks on `main` once the repo is public (not enforced on private repos with GitHub Free)
- 🟡 T8 Monitoring and costs (includes a teardown script that also deletes and recreates the load balancer): an alarm when the ingest task exits non-zero or doesn't run, the job's lines saved/skipped as CloudWatch metrics, CloudWatch alarms, a dashboard, one-command stop and teardown; local Grafana reads CloudWatch too (no Amazon Managed Grafana: about $9 a month per user, not worth it here)
  - ✅ **T8a Alerts** · done Dec 29: the ingest job reports Runs, GamesSaved, LinesSaved and DurationSeconds in CloudWatch's embedded metric format (skipped lines stay in the logs, where `run-ingest.ps1` counts them); alerts set up in the console (or with `alerts.ps1`) email through the `courtvision-alerts` SNS topic when an ingest task fails (EventBridge rule) or hasn't finished in 26 hours, when the API or web has no healthy task, on repeated 5xx answers, and when the database is short of disk or busy; a monthly budget before credits; `pause.ps1` and `resume.ps1` mute and unmute the alarms
  - ✅ **T8b Dashboard** · done Dec 29: a `CourtVision` CloudWatch dashboard (requests, 5xx, p90 response time, healthy tasks, ECS CPU and memory, database CPU, connections and disk, the ingest job's runs, lines, games and duration, CloudFront requests, and the six alarms), its source in `infra/aws/dashboard.json`; local Grafana reads CloudWatch through the read-only `courtvision-grafana` IAM user (keys in `.env`) with a "CourtVision · AWS" dashboard
  - ⬜ **T8c Teardown**: delete everything that bills while paused, the load balancer included, and rebuild it with one command
  - ✅ **First catch** · Dec 29: `courtvision-errors` fired around 3 PM; `/players/{id}/impact` and `/leaders/table` returned 500 for every player in 1980, 1981, 1984 and 1995, because a missing (NULL) stat in old box scores broke a season's totals. Fixed: missing stats count as 0, missing defensive rebounds = total minus offensive, players and teams with no possessions are left out; an unknown `?sort=` is a 400; the web server cleans up double slashes and returns 400 for addresses it can't decode
  - ✅ **T8d Better error alerts** · done Dec 29: the API logs every 500 with its full address (`RequestAddress`, query string included) and the web server logs its own; `ErrorDigest` collects the API's 500s and emails one summary every 15 minutes through the `courtvision-alerts` topic (each address, how often, the error and the line in our code), sent by `SnsAlertSender` as the new `courtvision-task` role (only `sns:Publish` on that topic), or to the log on a PC; CI signs in to public ECR before building and retries the MySQL test image
  - ✅ **T8e Nightly season check** · done Dec 30: after each import the ingest job loads every season's leaders table (with PER, BPM and VORP), leader cards and team ratings through the API's own services (`SeasonCheck`), reports `SeasonsChecked`, `FailedSeasons` and `CheckSeconds` in CloudWatch with the `courtvision-season-check` alarm, and emails the failing seasons with their pages, errors and the players whose box scores lack a stat (`SeasonCheckReport`, as `courtvision-task`); `run-ingest.ps1 -Steps check` runs it alone; the job no longer imports each season's games and box scores twice; no caches in the job
- 🔁 Refresh RDS with the 2026-27 data: replaced by T5's first full-season run (`run-ingest.ps1 -DaysBack 0`); the daily job keeps it current

## Phase 2: Live games (Kafka, Node.js, DynamoDB) ⬜

After Phase 4, so the new services join an existing pipeline.

Each service has its own folder under `services/` (created in Phase 0 T2, still empty):

| Folder                    | Job                                                                                                                                                  |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `services/ingestion`      | Node.js. Polls balldontlie for live scores during games and publishes each update to Kafka                                                           |
| `services/game-simulator` | Replays a finished game as live Kafka events (same message format), so live updates can be shown any time, not only on game nights                   |
| `services/live-gateway`   | Node.js. Consumes Kafka, keeps each game's live state in DynamoDB (one key per game, TTL after the final), pushes scores to browsers over WebSockets |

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
- ✅ Daily ingestion running on AWS, and the season read from the data (Phase 4 T5)
- ✅ CI badge (Phase 4 T7); visible to everyone once the repo is public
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
- Every task that changes code ends with the full ship sequence: `git push`, then `push-images.ps1`, then `deploy.ps1`, with what each one does (from T7: `git push` and GitHub Actions runs the other two; the guide says so and shows how to watch the run)
- Current framework APIs only (e.g. no `withFetch()` since Angular 22)
- Scripts that wait on AWS poll the status themselves; AWS's own waiters give up after 10 minutes
- Settings that depend on a paid plan say what to use on each plan (e.g. balldontlie requests per minute: 300 on GOAT, 50 on ALL-STAR, 4 on free)

## Learning

- ⬜ CW2 Angular workbook: W7 clamp walk-through, then concepts 8 to 10
- ⬜ Review sets for the 🔴 items: SQL 4.2, 5.1, W8; Angular 2.2, W5
- 🟡 Page maps: every page, browser to database, call by call (`docs/page-maps`). Home game strip done Dec 16 (PDF + interactive); then the rest of home, scoreboard, box score, leaders, players, player page, teams, team page
- ⬜ When the app is done: Angular guides graded against CourtVision. Inventory every Angular concept the app uses (with files and lines), grade each one beginner, intermediate or expert, write one guide per level (both editions, real CourtVision code as every example), plus a one-page skills matrix: concept, level, where it lives, which guide covers it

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

| Date     | Decision                                                                                                                                                                               |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nov 2026 | Ingest vendor data instead of proxying it (ADR-001)                                                                                                                                    |
| Dec 2026 | Phase 3 (UI) before Phase 2 (live games); Phase 4 (AWS) before Phase 2                                                                                                                 |
| Dec 2026 | Angular guides in workbook format from Phase 3 T3C                                                                                                                                     |
| Dec 14   | AWS: Free plan, admin IAM user + `aws login`, no Organizations (it would end the credits)                                                                                              |
| Dec 14   | RDS MySQL in the default VPC, not DynamoDB, for the stats (relational, flexible queries); DynamoDB for live games                                                                      |
| Dec 15   | Add a home page (Phase 3 T7) and SSR + SEO (Phase 3 T8) before deploying                                                                                                               |
| Dec 15   | Move to the 2026-27 season now; the season year lives in one constant (`Seasons.CURRENT`, `DEFAULT_SEASON`)                                                                            |
| Dec 15   | Grafana gets a task: Prometheus + Grafana locally (Phase 3 T9), CloudWatch on AWS (Phase 4 T8)                                                                                         |
| Dec 15   | Service folders: `ingestion`, `game-simulator`, `live-gateway` in Phase 2; `ai-service` in Phase 5                                                                                     |
| Dec 15   | Daily ingestion and season-from-data become Phase 4 T5, required before the link is shared                                                                                             |
| Dec 15   | Home page gets its own endpoint (`GET /api/v1/home`); the races reuse `/leaders`                                                                                                       |
| Dec 15   | Home page direction: B2 (broadcast style, built around attention research: few choices, time cues, progress, user-controlled motion, no dark patterns)                                 |
| Dec 16   | Daily ingestion is a scheduled ECS task from the API's image (ingest profile), not `@Scheduled` in the API or a Lambda                                                                 |
| Dec 16   | Daily runs load a rolling 3-day window with upserts instead of tracking the last run                                                                                                   |
| Dec 16   | The site's season is the newest game's season (switches on opening night); ingestion's season switches August 1                                                                        |
| Dec 16   | Leaderboard minimums scale with games played (full 20 games / 500 minutes from about 29 team games)                                                                                    |
| Dec 16   | No NBA photos or logos: licensed sources are business-priced; storylines and recaps come from our own data                                                                             |
| Dec 16   | Favicon: the header's orange ball (SVG, ICO and Apple touch icon)                                                                                                                      |
| Dec 16   | Phones get an installable web app (PWA, Phase 4 T6b) instead of app-store apps                                                                                                         |
| Dec 16   | Domain: `courtvision.live` (`courtvision.app` was taken; `.live` fits tonight's games and Phase 2's live scores)                                                                       |
| Dec 16   | Domain bought at Cloudflare Registrar and its DNS kept in Cloudflare (stays on the AWS Free plan); CloudFront and the certificate stay on AWS                                          |
| Dec 16   | Phase 3B added: StatMuse-style depth (history, head-to-head, splits, similar players, play-by-play, shot charts); head-to-head first, after a fan asked for it                         |
| Dec 16   | No betting odds, props or predictions, even though balldontlie GOAT includes them: CourtVision stays a stats site                                                                      |
| Dec 17   | History starts at 1979-80 (every stat the site uses exists from then); 1946-1978 come later as Phase 3B T8, once pages show "—" for stats that weren't recorded                        |
| Dec 30   | Game details (plays, shots, win probability) are ingested into MySQL like the rest (ADR-001), from 2025-26 on; Phase 3B T5 split into data, page, and comparison                       |
| Dec 30   | Phase 3B T6 gets its own `/rankings` page and splits into team rankings and trending players; trending measures Game Score, one number for scoring, rebounding, passing and efficiency |
| Dec 31   | Phase 3B T7 gets its own `/compare` page and splits into players and teams; the comparison lives in the address, so a link shares it, and needs no new endpoint                        |
