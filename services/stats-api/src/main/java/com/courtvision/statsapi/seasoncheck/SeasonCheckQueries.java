package com.courtvision.statsapi.seasoncheck;

import com.courtvision.statsapi.stats.Eras;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class SeasonCheckQueries {

    private final JdbcClient jdbc;

    public SeasonCheckQueries(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    private static final String SEASONS = """
            SELECT DISTINCT season FROM game
            WHERE postseason = FALSE
            ORDER BY season
            """;

    private static final String MISSING_STATS = """
            SELECT p.id AS playerId,
                   CONCAT(p.first_name, ' ', p.last_name) AS player,
                   COUNT(*) AS games
            FROM player_game_stats s
            JOIN game g ON g.id = s.game_id
            JOIN player p ON p.id = s.player_id
            WHERE g.season = :season AND g.postseason = FALSE
              AND (s.seconds_played IS NULL OR s.pts IS NULL
                   OR s.reb IS NULL OR s.ast IS NULL OR s.pf IS NULL
                   OR s.fgm IS NULL OR s.fga IS NULL
                   OR s.ftm IS NULL OR s.fta IS NULL
                   -- stats that weren't recorded yet that season don't count as missing
                   OR (:season >= :stealsFrom AND (s.oreb IS NULL OR s.dreb IS NULL
                                                   OR s.stl IS NULL OR s.blk IS NULL))
                   OR (:season >= :turnoversFrom AND s.turnover IS NULL)
                   OR (:season >= :threesFrom AND (s.fg3m IS NULL OR s.fg3a IS NULL)))
            GROUP BY p.id, p.first_name, p.last_name
            ORDER BY games DESC, player
            LIMIT :limit
            """;

    public List<Integer> seasons() {
        return jdbc.sql(SEASONS)
                .query(Integer.class)
                .list();
    }

    public List<MissingStats> missingStats(int season, int limit) {
        return jdbc.sql(MISSING_STATS)
                .param("season", season)
                .param("stealsFrom", Eras.STEALS_BLOCKS_OREB)
                .param("turnoversFrom", Eras.TURNOVERS)
                .param("threesFrom", Eras.THREES)
                .param("limit", limit)
                .query(MissingStats.class)
                .list();
    }
}
