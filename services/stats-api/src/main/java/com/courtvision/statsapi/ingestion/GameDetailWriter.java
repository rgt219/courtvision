package com.courtvision.statsapi.ingestion;

import com.courtvision.statsapi.gamedetail.GameClock;
import com.courtvision.statsapi.ingestion.balldontlie.DateRange;
import com.courtvision.statsapi.ingestion.balldontlie.PlayDto;
import com.courtvision.statsapi.ingestion.balldontlie.ShotDto;
import com.courtvision.statsapi.ingestion.balldontlie.WinProbabilityDto;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Saves a game's plays, shots and win probability with plain SQL: about 500
 * plays a game
 * go in as one batch instead of 500 entity saves. A game's old rows are deleted
 * first, in
 * the same transaction, so a reload replaces them and a failure leaves the old
 * ones.
 */
@Component
public class GameDetailWriter {

    private final JdbcClient jdbc;
    private final JdbcTemplate template;

    public GameDetailWriter(JdbcClient jdbc, JdbcTemplate template) {
        this.jdbc = jdbc;
        this.template = template;
    }

    /**
     * The finished games of a season to load: for a date range, every one in it (a
     * reload
     * picks up corrections); for the whole season, only those not loaded yet.
     */
    public List<GameRef> gamesToLoad(int season, DateRange dates) {
        String sql = dates.isAll()
                ? """
                        SELECT g.id, g.external_id AS externalId FROM game g
                        WHERE g.season = :season AND g.status LIKE 'Final%'
                          AND NOT EXISTS (SELECT 1 FROM game_details d WHERE d.game_id = g.id)
                        ORDER BY g.game_date, g.id
                        """
                : """
                        SELECT g.id, g.external_id AS externalId FROM game g
                        WHERE g.season = :season AND g.status LIKE 'Final%'
                          AND g.game_date BETWEEN :start AND :end
                        ORDER BY g.game_date, g.id
                        """;
        JdbcClient.StatementSpec query = jdbc.sql(sql).param("season", season);
        if (!dates.isAll()) {
            query = query.param("start", dates.start()).param("end", dates.end());
        }
        return query.query(GameRef.class).list();
    }

    @Transactional
    public DetailCounts save(long gameId, List<PlayDto> plays, List<ShotDto> shots,
            List<WinProbabilityDto> points) {
        Map<Integer, Long> teams = ids("SELECT id, external_id FROM team", Set.of());
        Set<Integer> shooters = shots.stream().map(ShotDto::playerId)
                .collect(Collectors.toSet());
        Map<Integer, Long> players = shooters.isEmpty() ? Map.of()
                : ids(
                        "SELECT id, external_id FROM player WHERE external_id IN (:ids)", shooters);

        for (String table : List.of("play", "shot", "win_probability", "game_details")) {
            jdbc.sql("DELETE FROM " + table + " WHERE game_id = :game")
                    .param("game", gameId).update();
        }
        insertPlays(gameId, plays, teams);
        insertShots(gameId, shots, teams, players);
        insertWinProbability(gameId, points);
        jdbc.sql("""
                INSERT INTO game_details (game_id, plays, shots, win_points)
                VALUES (:game, :plays, :shots, :points)
                """)
                .param("game", gameId).param("plays", plays.size())
                .param("shots", shots.size()).param("points", points.size())
                .update();
        return new DetailCounts(plays.size(), shots.size(), points.size());
    }

    private void insertPlays(long gameId, List<PlayDto> plays, Map<Integer, Long> teams) {
        List<Object[]> rows = new ArrayList<>();
        for (PlayDto play : plays) {
            rows.add(new Object[] {
                    gameId, play.order(), play.period(), play.clock(),
                    GameClock.elapsedSeconds(play.period(), play.clock()),
                    play.team() == null ? null : teams.get(play.team().id()),
                    cut(play.type(), 80), cut(play.text(), 500),
                    play.homeScore(), play.awayScore(),
                    play.scoringPlay(), play.shootingPlay(), play.scoreValue() });
        }
        template.batchUpdate("""
                INSERT INTO play (game_id, seq, period, clock, elapsed_seconds, team_id,
                    type, text, home_score, visitor_score, scoring_play, shooting_play,
                    score_value)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, rows);
    }

    private void insertShots(long gameId, List<ShotDto> shots, Map<Integer, Long> teams,
            Map<Integer, Long> players) {
        List<Object[]> rows = new ArrayList<>();
        for (ShotDto shot : shots) {
            rows.add(new Object[] {
                    gameId, shot.id(), players.get(shot.playerId()), teams.get(shot.teamId()),
                    shot.period(), shot.clock(),
                    GameClock.elapsedSeconds(shot.period(), shot.clock()),
                    shot.made(), shot.shotValue(), cut(shot.shotType(), 80),
                    shot.shotDistance(), shot.x(), shot.y(),
                    cut(shot.zoneBasic(), 40), cut(shot.zoneArea(), 40),
                    cut(shot.zoneRange(), 40) });
        }
        template.batchUpdate("""
                INSERT INTO shot (game_id, external_id, player_id, team_id, period, clock,
                    elapsed_seconds, made, shot_value, shot_type, distance_ft, x_ft, y_ft,
                    zone_basic, zone_area, zone_range)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, rows);
    }

    private void insertWinProbability(long gameId, List<WinProbabilityDto> points) {
        List<Object[]> rows = new ArrayList<>();
        for (int i = 0; i < points.size(); i++) {
            WinProbabilityDto point = points.get(i);
            WinProbabilityDto.PlayRef play = point.play();
            rows.add(new Object[] {
                    gameId, i + 1,
                    play == null ? null : play.period(),
                    play == null ? null : play.clock(),
                    play == null ? null : GameClock.elapsedSeconds(play.period(), play.clock()),
                    play == null ? null : play.homeScore(),
                    play == null ? null : play.visitorScore(),
                    point.homeWinProbability(), point.tieProbability() });
        }
        template.batchUpdate("""
                INSERT INTO win_probability (game_id, seq, period, clock, elapsed_seconds,
                    home_score, visitor_score, home_win_probability, tie_probability)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, rows);
    }

    public List<GameRef> gamesWithoutTeamStats(int season, DateRange dates) {
        String sql = dates.isAll()
                ? """
                        SELECT g.id, g.external_id AS externalId FROM game g
                        WHERE g.season = :season AND g.status LIKE 'Final%'
                          AND NOT EXISTS (SELECT 1 FROM team_game_stats t WHERE t.game_id = g.id)
                        ORDER BY g.game_date, g.id
                        """
                : """
                        SELECT g.id, g.external_id AS externalId FROM game g
                        WHERE g.season = :season AND g.status LIKE 'Final%'
                          AND g.game_date BETWEEN :start AND :end
                        ORDER BY g.game_date, g.id
                        """;
        JdbcClient.StatementSpec query = jdbc.sql(sql).param("season", season);
        if (!dates.isAll()) {
            query = query.param("start", dates.start()).param("end", dates.end());
        }
        return query.query(GameRef.class).list();
    }

    /** Replaces one game's team stats, skipping any team we don't have. */
    @Transactional
    public int saveTeamStats(long gameId, List<TeamGameTotals> totals) {
        Map<Integer, Long> teams = ids("SELECT id, external_id FROM team", Set.of());
        jdbc.sql("DELETE FROM team_game_stats WHERE game_id = :game")
                .param("game", gameId).update();
        int saved = 0;
        for (TeamGameTotals team : totals) {
            Long teamId = teams.get(team.teamExternalId());
            if (teamId == null) {
                continue;
            }
            jdbc.sql("""
                    INSERT INTO team_game_stats (game_id, team_id, points_paint,
                        points_fast_break, points_off_turnovers, points_second_chance)
                    VALUES (:game, :team, :paint, :fastBreak, :offTurnovers, :secondChance)
                    """)
                    .param("game", gameId).param("team", teamId)
                    .param("paint", team.pointsPaint())
                    .param("fastBreak", team.pointsFastBreak())
                    .param("offTurnovers", team.pointsOffTurnovers())
                    .param("secondChance", team.pointsSecondChance())
                    .update();
            saved++;
        }
        return saved;
    }

    /** balldontlie's id → ours, for teams (every one) or players (only these). */
    private Map<Integer, Long> ids(String sql, Set<Integer> externalIds) {
        JdbcClient.StatementSpec query = jdbc.sql(sql);
        if (!externalIds.isEmpty()) {
            query = query.param("ids", externalIds);
        }
        Map<Integer, Long> ids = new HashMap<>();
        query.query(row -> {
            ids.put(row.getInt("external_id"), row.getLong("id"));
        });
        return ids;
    }

    /** Longer text than the column holds would fail the whole game's insert. */
    private static String cut(String text, int max) {
        return text == null || text.length() <= max ? text : text.substring(0, max);
    }
}
