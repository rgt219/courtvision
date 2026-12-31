package com.courtvision.statsapi.trending;

import java.time.LocalDate;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class TrendingQueries {

    private static final String LAST_GAME_DATE = """
            SELECT MAX(g.game_date)
            FROM game g
            WHERE g.season = :season
              AND g.postseason = FALSE
              AND EXISTS (SELECT 1 FROM player_game_stats s WHERE s.game_id = g.id)
            """;

    private static final String TRENDING = """
            WITH game_lines AS (
                SELECT s.player_id, s.team_id, g.game_date, s.pts,
                       s.pts + 0.4 * s.fgm - 0.7 * s.fga - 0.4 * (s.fta - s.ftm)
                       + 0.7 * s.oreb + 0.3 * s.dreb + s.stl + 0.7 * s.ast + 0.7 * s.blk
                       - 0.4 * s.pf - s.turnover AS game_score,
                       ROW_NUMBER() OVER (PARTITION BY s.player_id
                                          ORDER BY g.game_date DESC, g.id DESC) AS newest
                FROM player_game_stats s
                JOIN game g ON g.id = s.game_id
                WHERE g.season = :season
                  AND g.postseason = FALSE
                  AND s.seconds_played > 0
                  AND g.game_date <= :to
            ),
            players AS (
                SELECT player_id,
                       MAX(CASE WHEN newest = 1 THEN team_id END) AS team_id,
                       SUM(game_date >= :from) AS recent_games,
                       SUM(game_date < :from) AS earlier_games,
                       AVG(CASE WHEN game_date >= :from THEN game_score END) as recent_gs,
                       AVG(CASE WHEN game_date < :from THEN game_score END) as earlier_gs,
                       AVG(CASE WHEN game_date >= :from THEN pts END) as recent_pts,
                       AVG(CASE WHEN game_date < :from THEN pts END) as earlier_pts
                FROM game_lines
                GROUP BY player_id
                HAVING recent_games >= :minRecent AND COUNT(*) >= :minGames
            )
            SELECT p.player_id AS playerId,
                   CONCAT(pl.first_name, ' ', pl.last_name) AS name,
                   t.id AS teamId,
                   t.abbreviation AS team,
                   p.recent_games AS recentGames,
                   p.earlier_games AS earlierGames,
                   ROUND(p.recent_gs, 1) AS recentGameScore,
                   ROUND(p.earlier_gs, 1) AS earlierGameScore,
                   ROUND(p.recent_gs - p.earlier_gs, 1) AS jump,
                   ROUND(p.recent_pts, 1) AS recentPoints,
                   ROUND(p.earlier_pts, 1) AS earlierPoints
            FROM players p
            JOIN player pl ON pl.id = p.player_id
            JOIN team t ON t.id = p.team_id
            ORDER BY jump DESC, name
            """;

    private final JdbcClient jdbc;

    public TrendingQueries(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public LocalDate lastGameDate(int season) {
        return jdbc.sql(LAST_GAME_DATE)
                .param("season", season)
                .query(LocalDate.class)
                .optional()
                .orElse(null);
    }

    public List<TrendingPlayer> players(int season, LocalDate from, LocalDate to,
            int minRecent, int minGames) {
        return jdbc.sql(TRENDING)
                .param("season", season)
                .param("from", from)
                .param("to", to)
                .param("minRecent", minRecent)
                .param("minGames", minGames)
                .query(TrendingPlayer.class)
                .list();
    }
}
