package com.courtvision.statsapi.ingestion;

import com.courtvision.statsapi.ingestion.balldontlie.ApiResponse;
import com.courtvision.statsapi.ingestion.balldontlie.BalldontlieClient;
import com.courtvision.statsapi.ingestion.balldontlie.DateRange;
import com.courtvision.statsapi.ingestion.balldontlie.GameDto;
import com.courtvision.statsapi.ingestion.balldontlie.PlayerDto;
import com.courtvision.statsapi.ingestion.balldontlie.StatDto;
import com.courtvision.statsapi.ingestion.balldontlie.TeamDto;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class IngestionService {

    private static final Logger log = LoggerFactory.getLogger(IngestionService.class);

    private final BalldontlieClient client;
    private final IngestionWriter writer;

    public IngestionService(BalldontlieClient client, IngestionWriter writer) {
        this.client = client;
        this.writer = writer;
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
}