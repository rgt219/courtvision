package com.courtvision.statsapi.ingestion;

import com.courtvision.statsapi.ingestion.balldontlie.AdvancedStatDto;
import com.courtvision.statsapi.ingestion.balldontlie.ApiResponse;
import com.courtvision.statsapi.ingestion.balldontlie.BalldontlieClient;
import com.courtvision.statsapi.ingestion.balldontlie.DateRange;
import com.courtvision.statsapi.ingestion.balldontlie.GameDto;
import com.courtvision.statsapi.ingestion.balldontlie.PlayDto;
import com.courtvision.statsapi.ingestion.balldontlie.PlayerDto;
import com.courtvision.statsapi.ingestion.balldontlie.ShotDto;
import com.courtvision.statsapi.ingestion.balldontlie.StatDto;
import com.courtvision.statsapi.ingestion.balldontlie.TeamDto;
import com.courtvision.statsapi.ingestion.balldontlie.WinProbabilityDto;
import java.util.ArrayList;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class IngestionService {

    private static final Logger log = LoggerFactory.getLogger(IngestionService.class);

    /** balldontlie's play-by-play starts with the 2025-26 season. */
    static final int FIRST_DETAIL_SEASON = 2025;

    private final BalldontlieClient client;
    private final IngestionWriter writer;
    private final GameDetailWriter details;

    public IngestionService(BalldontlieClient client, IngestionWriter writer,
            GameDetailWriter details) {
        this.client = client;
        this.writer = writer;
        this.details = details;
    }

    public void ingestTeams() {
        List<TeamDto> dtos = client.fetchTeams();
        writer.saveTeams(dtos);
        log.info("Saved {} teams", dtos.size());
    }

    public void ingestPlayers(int maxPages) {
        Integer cursor = null;
        int pages = 0;
        int total = 0;
        do {
            ApiResponse<PlayerDto> page = client.fetchPlayersPage(cursor);
            writer.savePlayers(page.data());
            pages++;
            total += page.data().size();
            cursor = page.meta() == null ? null : page.meta().nextCursor();
            log.info("Saved player page {} ({} players so far)", pages, total);
        } while (cursor != null && (maxPages == 0 || pages < maxPages));
        log.info("Player ingestion finished: {} players in {} pages", total, pages);
    }

    public int ingestGames(int season, DateRange dates, int maxPages) {
        Integer cursor = null;
        int pages = 0;
        int total = 0;
        do {
            ApiResponse<GameDto> page = client.fetchGamesPage(season, dates, cursor);
            total += writer.saveGames(page.data());
            pages++;
            cursor = page.meta() == null ? null : page.meta().nextCursor();
            log.info("Saved games page {} for season {} ({} games so far)", pages, season, total);
        } while (cursor != null && (maxPages == 0 || pages < maxPages));
        log.info("Game ingestion finished: {} games for season {}, {}",
                total, season, dates);
        return total;
    }

    public int ingestStats(int season, DateRange dates, int maxPages) {
        Integer cursor = null;
        int pages = 0;
        int total = 0;
        do {
            ApiResponse<StatDto> page = client.fetchStatsPage(season, dates, cursor);
            total += writer.saveStats(page.data());
            pages++;
            cursor = page.meta() == null ? null : page.meta().nextCursor();
            log.info("Saved stats page {} for season {} ({} lines so far)", pages, season, total);
        } while (cursor != null && (maxPages == 0 || pages < maxPages));
        log.info("Stats ingestion finished: {} lines for season {}", total, season);
        return total;
    }

    /**
     * Plays, shots and win probability for the season's finished games: every game
     * in the
     * date range, or for a whole season only those not loaded yet. One game failing
     * (balldontlie down for it) is logged and skipped; the next run tries it again.
     */
    public int ingestDetails(int season, DateRange dates) {
        if (season < FIRST_DETAIL_SEASON) {
            log.info("No play-by-play before {}; skipping details for {}",
                    FIRST_DETAIL_SEASON, season);
            return 0;
        }
        List<GameRef> games = details.gamesToLoad(season, dates);
        int loaded = 0;
        int failed = 0;
        for (GameRef game : games) {
            try {
                List<PlayDto> plays = client.fetchPlays(game.externalId());
                List<ShotDto> shots = fetchAllShots(game.externalId());
                List<WinProbabilityDto> points = client.fetchWinProbabilities(game.externalId());
                DetailCounts counts = details.save(game.id(), plays, shots, points);
                loaded++;
                log.debug("Game {}: {}", game.id(), counts);
            } catch (RuntimeException e) {
                failed++;
                log.warn("Couldn't load the details of game {} (balldontlie {}): {}",
                        game.id(), game.externalId(), e.toString());
            }
            if ((loaded + failed) % 25 == 0) {
                log.info("Details: {} of {} games for season {}", loaded + failed,
                        games.size(), season);
            }
        }
        log.info("Details ingestion finished: {} games for season {}, {} ({} failed)",
                loaded, season, dates, failed);
        return loaded;
    }

    public int ingestTeamStats(int season, DateRange dates) {
        if (season < FIRST_DETAIL_SEASON) {
            log.info("No game details before {}; skipping team stats for {}",
                    FIRST_DETAIL_SEASON, season);
            return 0;
        }
        List<GameRef> games = details.gamesWithoutTeamStats(season, dates);
        int loaded = 0;
        int failed = 0;
        for (GameRef game : games) {
            try {
                List<AdvancedStatDto> lines = new ArrayList<>();
                Integer cursor = null;
                do {
                    ApiResponse<AdvancedStatDto> page = client.fetchAdvancedStatsPage(game.externalId(), cursor);
                    lines.addAll(page.data());
                    cursor = page.meta() == null ? null : page.meta().nextCursor();
                } while (cursor != null);
                details.saveTeamStats(game.id(), TeamGameTotals.from(lines));
                loaded++;
            } catch (RuntimeException e) {
                failed++;
                log.warn("Couldn't load the team stats of game {} (balldontlie {}): {}",
                        game.id(), game.externalId(), e.toString());
            }
        }
        log.info("Team stats ingestion finished: {} games for season {}, {} ({} failed)",
                loaded, season, dates, failed);
        return loaded;
    }

    private List<ShotDto> fetchAllShots(int gameExternalId) {
        List<ShotDto> shots = new ArrayList<>();
        Integer cursor = null;
        do {
            ApiResponse<ShotDto> page = client.fetchShotsPage(gameExternalId, cursor);
            shots.addAll(page.data());
            cursor = page.meta() == null ? null : page.meta().nextCursor();
        } while (cursor != null);
        return shots;
    }
}
