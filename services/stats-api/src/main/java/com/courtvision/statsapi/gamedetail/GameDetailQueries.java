package com.courtvision.statsapi.gamedetail;

import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class GameDetailQueries {

    private final JdbcClient jdbc;

    public GameDetailQueries(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    private static final String PLAYS = """
            SELECT p.seq, p.period, p.clock, p.elapsed_seconds AS elapsedSeconds,
                   t.abbreviation AS team, p.type, p.text,
                   p.home_score AS homeScore, p.visitor_score AS visitorScore,
                   p.scoring_play AS scoringPlay, p.score_value AS scoreValue
            FROM play p
            LEFT JOIN team t ON t.id = p.team_id
            WHERE p.game_id = :game
            ORDER BY p.seq
            """;

    private static final String SHOTS = """
            SELECT s.player_id AS playerId,
                   CONCAT(pl.first_name, ' ', pl.last_name) AS player,
                   t.abbreviation AS team, s.period, s.clock,
                   s.elapsed_seconds AS elapsedSeconds, s.made,
                   s.shot_value AS shotValue, s.shot_type AS shotType,
                   s.distance_ft AS distanceFt, s.x_ft AS xFt, s.y_ft AS yFt,
                   s.zone_basic AS zone
            FROM shot s
            LEFT JOIN player pl ON pl.id = s.player_id
            LEFT JOIN team t ON t.id = s.team_id
            WHERE s.game_id = :game
            ORDER BY s.period, s.elapsed_seconds, s.external_id
            """;

    private static final String WIN_PROBABILITY = """
            SELECT w.period, w.clock, w.elapsed_seconds AS elapsedSeconds,
                   w.home_score AS homeScore, w.visitor_score AS visitorScore,
                   w.home_win_probability AS homeWinProbability
            FROM win_probability w
            WHERE w.game_id = :game AND w.elapsed_seconds IS NOT NULL
            ORDER BY w.seq
            """;

    private static final String SCORE_POINTS = """
            SELECT p.home_score AS homeScore, p.visitor_score AS visitorScore
            FROM play p
            WHERE p.game_id = :game
              AND p.home_score IS NOT NULL AND p.visitor_score IS NOT NULL
            ORDER BY p.seq
            """;

    private static final String TEAM_STATS = """
            SELECT t.abbreviation AS team, s.points_paint AS pointsPaint,
                   s.points_fast_break AS pointsFastBreak,
                   s.points_off_turnovers AS pointsOffTurnovers,
                   s.points_second_chance AS pointsSecondChance
            FROM team_game_stats s
            JOIN team t ON t.id = s.team_id
            WHERE s.game_id = :game
            ORDER BY t.abbreviation
            """;

    public List<PlayResponse> plays(long gameId) {
        return jdbc.sql(PLAYS)
                .param("game", gameId)
                .query(PlayResponse.class)
                .list();
    }

    public List<ShotResponse> shots(long gameId) {
        return jdbc.sql(SHOTS)
                .param("game", gameId)
                .query(ShotResponse.class)
                .list();
    }

    public List<WinPoint> winProbability(long gameId) {
        return jdbc.sql(WIN_PROBABILITY)
                .param("game", gameId)
                .query(WinPoint.class)
                .list();
    }

    public List<ScorePoint> scorePoints(long gameId) {
        return jdbc.sql(SCORE_POINTS)
                .param("game", gameId)
                .query(ScorePoint.class)
                .list();
    }

    public List<TeamGameStats> teamStats(long gameId) {
        return jdbc.sql(TEAM_STATS)
                .param("game", gameId)
                .query(TeamGameStats.class)
                .list();
    }
}
