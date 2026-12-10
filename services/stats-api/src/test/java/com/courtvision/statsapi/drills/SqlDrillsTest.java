package com.courtvision.statsapi.drills;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;

import com.courtvision.statsapi.TestcontainersConfiguration;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase.Replace;
import org.springframework.boot.jdbc.test.autoconfigure.JdbcTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.testcontainers.shaded.org.checkerframework.checker.units.qual.s;

/**
 * Concept Workbook, Chapter 1: SQL. Each test has an empty query for you to
 * write.
 * Run them with: .\mvnw test -Dtest=SqlDrillsTest
 * Every test starts red. Green means your SQL returns exactly the expected
 * rows.
 *
 * The practice data (seeded before every test) is described in the workbook.
 */
@JdbcTest
@AutoConfigureTestDatabase(replace = Replace.NONE)
@Import(TestcontainersConfiguration.class)
class SqlDrillsTest {

        static final long DEN = 1, LAL = 2, BOS = 3;
        static final long JOKIC = 10, MURRAY = 11, BRAUN = 12, LEBRON = 13, TATUM = 14;

        @Autowired
        JdbcClient jdbc;

        // ─────────────────────────────── Write your answers here
        // ───────────────────────────────

        /** W1 · Denver's 2025 regular-season games, oldest first. Columns: id */
        static final String W1 = """
                        SELECT id
                        FROM game
                        WHERE (home_team_id = 1 OR visitor_team_id = 1) AND postseason = false AND season = 2025
                        ORDER BY game_date;
                        """;

        /**
         * W2 · Every box-score line from game 100: last name, team abbreviation,
         * points. Most points first.
         */
        static final String W2 = """
                        SELECT p.last_name, t.abbreviation, s.pts
                        FROM player_game_stats s
                        JOIN player p ON p.id = s.player_id
                        JOIN team t on t.id = s.team_id
                        WHERE s.game_id = 100
                        ORDER BY pts DESC
                        """;

        /**
         * W3 · Every player whose team_id is Denver, with how many 2025 regular-season
         * games he played (seconds > 0),
         * INCLUDING players who played none. Columns: last_name, games. Ordered by last
         * name.
         */
        static final String W3 = """
                        SELECT p.last_name, COUNT(s.player_id) AS games
                        FROM player p
                        LEFT JOIN player_game_stats s
                        ON s.player_id = p.id
                        AND s.seconds_played > 0
                        AND s.game_id IN (SELECT id FROM game WHERE postseason = false AND season = 2025)
                        WHERE p.team_id = 1
                        GROUP BY p.id, p.last_name
                        ORDER BY p.last_name
                                       """;

        /*
         * 
         * SELECT COUNT(*), COUNT(s.pts), AVG(s.pts)
         * FROM player_game_stats s
         * JOIN game g ON g.id = s.game_id
         * WHERE s.player_id = 10 AND g.postseason = FALSE;
         * 
         * /**
         * W4 · Jokic's 2025 regular-season points per game, counting only games he
         * played. One column: ppg (1 decimal).
         */
        static final String W4 = """
                        SELECT AVG(s.pts)
                        FROM player_game_stats s
                        JOIN game g ON g.id = s.game_id
                        WHERE s.player_id = 10 AND g.postseason = FALSE AND s.seconds_played > 0 AND g.season = 2025
                        """;

        /**
         * W5 · Every player's 2025 regular-season points per game (played games only).
         * Columns: last_name, games, ppg. Best first.
         */
        static final String W5 = """
                        SELECT p.last_name, COUNT(s.pts) as games, ROUND(AVG(s.pts), 1) as ppg
                        FROM player_game_stats s
                        JOIN player p ON p.id = s.player_id
                        JOIN game g ON g.id = s.game_id
                        WHERE g.season = 2025 and g.postseason = false and s.seconds_played > 0
                        GROUP BY p.last_name, p.id
                        ORDER BY ppg DESC
                                                """;

        /** W6 · Same as W5, but only players with at least 2 games. */
        static final String W6 = """
                        SELECT p.last_name, ROUND(AVG(s.pts), 1) as ppg, COUNT(s.pts) as games
                        FROM player_game_stats s
                        JOIN player p ON p.id = s.player_id
                        JOIN game g ON g.id = s.game_id
                        WHERE g.season = 2025 and g.postseason = false and s.seconds_played > 0
                        GROUP BY p.last_name, p.id
                        HAVING COUNT(*) >= 2
                        ORDER BY ppg DESC

                                                """;

        /**
         * W7 · Every player's 2025 regular-season three-point % (0-100, 1 decimal),
         * NULL if he never attempted one.
         * Columns: last_name, three_pct. Ordered by last name.
         */
        static final String W7 = """
                                                SELECT p.last_name, 100 * ROUND(
                                SUM(s.fg3m) / NULLIF(SUM(s.fg3a), 0), 3
                            ) as three_pct
                        FROM player_game_stats s
                            JOIN player p ON p.id = s.player_id
                        WHERE
                            s.game_id IN (
                                SELECT id
                                FROM game
                                WHERE
                                    postseason = false
                                    AND season = 2025
                            )
                        GROUP BY
                            p.id,
                            p.last_name
                        ORDER BY p.last_name ASC
                                                """;

        /**
         * W8 · The last names of players who played at least one 2025 regular-season
         * game FOR Denver. No duplicates, A to Z.
         */
        static final String W8 = """
                        -- your SQL here
                        """;

        /**
         * W9 · Murray's 2025 regular-season games: date, points, and his running points
         * total so far. Oldest first.
         */
        static final String W9 = """
                        -- your SQL here
                        """;

        /**
         * W10 · W5's list with a rank column: last_name, ppg, ranking (1 = best). Best
         * first.
         */
        static final String W10 = """
                        -- your SQL here
                        """;

        // ─────────────────────────────── The tests (don't change these)
        // ───────────────────────────────

        @Test
        void w1_filterAndOrder() {
                assertThat(jdbc.sql(W1).query(Long.class).list()).containsExactly(100L, 101L, 102L);
        }

        @Test
        void w2_innerJoin() {
                assertThat(rows(W2)).extracting(r -> r.get(0), r -> r.get(1), r -> num(r.get(2)))
                                .containsExactly(tuple("Jokic", "DEN", 30.0), tuple("James", "LAL", 26.0),
                                                tuple("Murray", "DEN", 22.0));
        }

        @Test
        void w3_leftJoinKeepsPlayersWithNoGames() {
                assertThat(rows(W3)).extracting(r -> r.get(0), r -> num(r.get(1)))
                                .containsExactly(tuple("Braun", 0.0), tuple("Jokic", 2.0), tuple("Murray", 3.0));
        }

        @Test
        void w4_aggregateWithoutGroupBy() {
                assertThat(rows(W4)).extracting(r -> num(r.get(0))).containsExactly(27.0);
        }

        @Test
        void w5_groupBy() {
                assertThat(rows(W5)).extracting(r -> r.get(0), r -> num(r.get(1)), r -> num(r.get(2)))
                                .containsExactly(tuple("Jokic", 2.0, 27.0), tuple("James", 1.0, 26.0),
                                                tuple("Tatum", 2.0, 25.5), tuple("Murray", 3.0, 22.7));
        }

        @Test
        void w6_having() {
                assertThat(rows(W6)).extracting(r -> r.get(0))
                                .containsExactly("Jokic", "Tatum", "Murray");
        }

        @Test
        void w7_nullWhenNoAttempts() {
                assertThat(rows(W7)).extracting(r -> r.get(0), r -> num(r.get(1)))
                                .containsExactly(tuple("James", null), tuple("Jokic", 37.5), tuple("Murray", 40.9),
                                                tuple("Tatum", 33.3));
        }

        // @Test
        // void w8_noDuplicates() {
        // assertThat(jdbc.sql(W8).query(String.class).list()).containsExactly("Jokic",
        // "Murray");
        // }

        // @Test
        // void w9_runningTotal() {
        // assertThat(rows(W9)).extracting(r -> num(r.get(1)), r -> num(r.get(2)))
        // .containsExactly(tuple(22.0, 22.0), tuple(28.0, 50.0), tuple(18.0, 68.0));
        // }

        // @Test
        // void w10_rank() {
        // assertThat(rows(W10)).extracting(r -> r.get(0), r -> num(r.get(2)))
        // .containsExactly(tuple("Jokic", 1.0), tuple("James", 2.0), tuple("Tatum",
        // 3.0),
        // tuple("Murray", 4.0));
        // }

        // ─────────────────────────────── Practice data ───────────────────────────────

        @BeforeEach
        void seed() {
                team(DEN, "DEN");
                team(LAL, "LAL");
                team(BOS, "BOS");
                player(JOKIC, "Nikola", "Jokic", "C", "15", DEN);
                player(MURRAY, "Jamal", "Murray", "G", "27", DEN);
                player(BRAUN, "Christian", "Braun", "G", "0", DEN); // on the roster, never played
                player(LEBRON, "LeBron", "James", "F", "23", LAL);
                player(TATUM, "Jayson", "Tatum", "F", "0", BOS);
                game(100, "2025-10-22", false, DEN, LAL);
                game(101, "2025-10-24", false, BOS, DEN);
                game(102, "2025-10-26", false, DEN, BOS);
                game(103, "2026-04-20", true, DEN, LAL); // playoffs, still season 2025

                // player, game, team, seconds, pts, reb, ast, fgm, fga, 3pm, 3pa, ftm, fta
                line(JOKIC, 100, DEN, 2100, 30, 12, 10, 11, 20, 2, 5, 6, 8);
                line(JOKIC, 101, DEN, 2000, 24, 14, 9, 10, 18, 1, 3, 3, 4);
                line(JOKIC, 102, DEN, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0); // did not play
                line(JOKIC, 103, DEN, 2400, 40, 15, 12, 15, 25, 3, 6, 7, 8); // playoffs
                line(MURRAY, 100, DEN, 2000, 22, 4, 7, 8, 17, 3, 7, 3, 3);
                line(MURRAY, 101, DEN, 2100, 28, 5, 6, 10, 20, 4, 9, 4, 4);
                line(MURRAY, 102, DEN, 1900, 18, 3, 8, 7, 16, 2, 6, 2, 2);
                line(LEBRON, 100, LAL, 2200, 26, 8, 9, 10, 19, 0, 0, 6, 6); // no threes attempted
                line(TATUM, 101, BOS, 2300, 31, 9, 5, 11, 22, 4, 10, 5, 6);
                line(TATUM, 102, BOS, 2200, 20, 7, 4, 7, 18, 2, 8, 4, 5);
        }

        /** Each row as a list of its column values, in the order you selected them. */
        private List<List<Object>> rows(String sql) {
                return jdbc.sql(sql).query().listOfRows().stream()
                                .map(row -> (List<Object>) new ArrayList<>(row.values()))
                                .toList();
        }

        private static Double num(Object value) {
                return value == null ? null : ((Number) value).doubleValue();
        }

        private void team(long id, String abbreviation) {
                jdbc.sql("INSERT INTO team (id, external_id, abbreviation, city, name, full_name) VALUES (?, ?, ?, ?, ?, ?)")
                                .params(id, (int) id, abbreviation, "City", abbreviation, abbreviation)
                                .update();
        }

        private void player(long id, String first, String last, String position, String jersey, long teamId) {
                jdbc.sql("""
                                INSERT INTO player (id, external_id, first_name, last_name, position, jersey_number, team_id)
                                VALUES (?, ?, ?, ?, ?, ?, ?)
                                """)
                                .params(id, (int) id, first, last, position, jersey, teamId)
                                .update();
        }

        private void game(long id, String date, boolean postseason, long home, long visitor) {
                jdbc.sql("""
                                INSERT INTO game (id, external_id, game_date, season, postseason, status, home_team_id, visitor_team_id)
                                VALUES (?, ?, ?, 2025, ?, 'Final', ?, ?)
                                """)
                                .params(id, (int) id, LocalDate.parse(date), postseason, home, visitor)
                                .update();
        }

        private void line(long player, long game, long team, int secs, int pts, int reb, int ast,
                        int fgm, int fga, int fg3m, int fg3a, int ftm, int fta) {
                jdbc.sql("""
                                INSERT INTO player_game_stats (player_id, game_id, team_id, seconds_played, pts, reb, oreb, dreb,
                                    ast, stl, blk, turnover, pf, fgm, fga, fg3m, fg3a, ftm, fta)
                                VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, 0, 0, 0, 0, ?, ?, ?, ?, ?, ?)
                                """)
                                .params(player, game, team, secs, pts, reb, reb, ast, fgm, fga, fg3m, fg3a, ftm, fta)
                                .update();
        }
}
