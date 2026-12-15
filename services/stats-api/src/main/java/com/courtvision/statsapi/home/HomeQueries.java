package com.courtvision.statsapi.home;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class HomeQueries {

    private static final String RECORDS = """
            SELECT r.teamId,
            SUM(r.won) AS wins,
            SUM(1 - r.won) AS losses
            FROM (
            SELECT g.home_team_id AS teamId,
            g.home_team_score > g.visitor_team_score AS won
            FROM game g
            WHERE g.season = :season
            AND g.postseason = FALSE
            AND g.status LIKE 'Final%'
            UNION ALL
            SELECT g.visitor_team_id,
            g.visitor_team_score > g.home_team_score
            FROM game g
            WHERE g.season = :season
            AND g.postseason = FALSE
            AND g.status LIKE 'Final%'
            ) AS r
            GROUP BY r.teamId
            """;

    private static final String GAME_HIGH = """
            SELECT CONCAT(p.first_name, ' ', p.last_name) AS player,
            s.%s AS value,
            opp.abbreviation AS opponent,
            g.game_date AS date
            FROM player_game_stats s
            JOIN game g ON g.id = s.game_id
            JOIN player p ON p.id = s.player_id
            JOIN team opp ON opp.id = IF(g.home_team_id = s.team_id,
            g.visitor_team_id,
            g.home_team_id)
            WHERE g.season = :season
            AND g.postseason = FALSE
            AND s.%s IS NOT NULL
            ORDER BY s.%s DESC, g.game_date
            LIMIT 1
            """;

    private static final String BIGGEST_WIN = """
            SELECT w.abbreviation AS winner,
            l.abbreviation AS loser,
            ABS(g.home_team_score - g.visitor_team_score) AS margin,
            g.game_date AS date
            FROM game g
            JOIN team w ON w.id = IF(g.home_team_score > g.visitor_team_score,
            g.home_team_id, g.visitor_team_id)
            JOIN team l ON l.id = IF(g.home_team_score > g.visitor_team_score,
            g.visitor_team_id, g.home_team_id)
            WHERE g.season = :season
            AND g.postseason = FALSE
            AND g.status LIKE 'Final%'
            ORDER BY margin DESC, g.game_date
            LIMIT 1
            """;

    private static final String TRIPLE_DOUBLES = """
            SELECT CONCAT(p.first_name, ' ', p.last_name) AS player,
            COUNT(*) AS total
            FROM player_game_stats s
            JOIN game g ON g.id = s.game_id
            JOIN player p ON p.id = s.player_id
            WHERE g.season = :season
            AND g.postseason = FALSE
            AND (s.pts >= 10) + (s.reb >= 10) + (s.ast >= 10)
            + (s.stl >= 10) + (s.blk >= 10) >= 3
            GROUP BY s.player_id, p.first_name, p.last_name
            ORDER BY total DESC, p.last_name
            LIMIT 2
            """;

    public record RecordRow(long teamId, int wins, int losses) {
    }

    public record GameHigh(String player, int value, String opponent, LocalDate date) {
    }

    public record BigWin(String winner, String loser, int margin, LocalDate date) {
    }

    public record PlayerCount(String player, long total) {
    }

    private final JdbcClient jdbc;

    public HomeQueries(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public Map<Long, TeamRecord> records(int season) {
        return jdbc.sql(RECORDS)
                .param("season", season)
                .query(RecordRow.class)
                .list()
                .stream()
                .collect(Collectors.toMap(
                        RecordRow::teamId,
                        row -> new TeamRecord(row.wins(), row.losses())));
    }

    public Optional<GameHigh> gameHigh(String column, int season) {
        return jdbc.sql(GAME_HIGH.formatted(column, column, column))
                .param("season", season)
                .query(GameHigh.class)
                .optional();
    }

    public Optional<BigWin> biggestWin(int season) {
        return jdbc.sql(BIGGEST_WIN)
                .param("season", season)
                .query(BigWin.class)
                .optional();
    }

    public List<PlayerCount> tripleDoubles(int season) {
        return jdbc.sql(TRIPLE_DOUBLES)
                .param("season", season)
                .query(PlayerCount.class)
                .list();
    }
}