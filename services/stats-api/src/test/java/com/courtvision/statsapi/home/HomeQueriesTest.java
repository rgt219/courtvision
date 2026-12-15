package com.courtvision.statsapi.home;

import static org.assertj.core.api.Assertions.assertThat;
import com.courtvision.statsapi.TestcontainersConfiguration;
import java.time.LocalDate;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase.Replace;
import org.springframework.boot.jdbc.test.autoconfigure.JdbcTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;

@JdbcTest
@AutoConfigureTestDatabase(replace = Replace.NONE)
@Import({ TestcontainersConfiguration.class, HomeQueries.class })
class HomeQueriesTest {
    static final long DEN = 1, LAL = 2, BOS = 3;
    static final long JOKIC = 10, LEBRON = 12;
    @Autowired
    JdbcClient jdbc;
    @Autowired
    HomeQueries queries;

    @BeforeEach
    void seed() {
        team(DEN, "DEN");
        team(LAL, "LAL");
        team(BOS, "BOS");
        player(JOKIC, "Nikola", "Jokic", DEN);
        player(LEBRON, "LeBron", "James", LAL);
        // id, date, playoffs, status, home, home pts, visitor, visitor pts
        game(100, "2026-10-22", false, "Final", DEN, 120, LAL, 100); // DEN by 20
        game(101, "2026-10-24", false, "Final", BOS, 110, DEN, 112); // DEN by 2
        game(102, "2026-10-26", false, "Final/OT", LAL, 130, BOS, 99); // LAL by 31
        game(103, "2027-04-20", true, "Final", DEN, 140, LAL, 90); // playoffs: ignored
        game(104, "2026-12-20", false, "2026-12-20T01:00:00Z", DEN, 0, BOS, 0); // not played
        // player, game, team, pts, reb, ast, 3pm
        line(JOKIC, 100, DEN, 31, 14, 11, 2); // triple-double
        line(JOKIC, 101, DEN, 28, 12, 10, 1); // triple-double
        line(LEBRON, 100, LAL, 35, 10, 10, 6); // triple-double, most threes
        line(LEBRON, 102, LAL, 41, 7, 9, 3); // most points
        line(JOKIC, 103, DEN, 60, 20, 20, 9); // playoffs: ignored
    }

    @Test
    void records_countRegularSeasonFinalsOnly() {
        var records = queries.records(2026);
        assertThat(records.get(DEN)).isEqualTo(new TeamRecord(2, 0));
        assertThat(records.get(LAL)).isEqualTo(new TeamRecord(1, 1));
        assertThat(records.get(BOS)).isEqualTo(new TeamRecord(0, 2));
    }

    @Test
    void gameHigh_findsThePlayerAndTheOpponent() {
        var points = queries.gameHigh("pts", 2026).orElseThrow();
        var threes = queries.gameHigh("fg3m", 2026).orElseThrow();
        assertThat(points).isEqualTo(new HomeQueries.GameHigh(
                "LeBron James", 41, "BOS", LocalDate.of(2026, 10, 26)));
        assertThat(threes.player()).isEqualTo("LeBron James");
        assertThat(threes.opponent()).isEqualTo("DEN");
    }

    @Test
    void biggestWin_namesWinnerAndLoser() {
        assertThat(queries.biggestWin(2026)).contains(new HomeQueries.BigWin(
                "LAL", "BOS", 31, LocalDate.of(2026, 10, 26)));
    }

    @Test
    void tripleDoubles_rankPlayersByCount() {
        assertThat(queries.tripleDoubles(2026)).containsExactly(
                new HomeQueries.PlayerCount("Nikola Jokic", 2),
                new HomeQueries.PlayerCount("LeBron James", 1));
    }

    @Test
    void anEmptySeason_givesNoFacts() {
        assertThat(queries.records(2030)).isEmpty();
        assertThat(queries.gameHigh("pts", 2030)).isEmpty();
        assertThat(queries.biggestWin(2030)).isEmpty();
        assertThat(queries.tripleDoubles(2030)).isEmpty();
    }

    private void team(long id, String abbreviation) {
        jdbc.sql("""
                INSERT INTO team (id, external_id, abbreviation, city, name, full_name)
                VALUES (?, ?, ?, ?, ?, ?)
                """)
                .params(id, (int) id, abbreviation, "City", abbreviation, abbreviation)
                .update();
    }

    private void player(long id, String first, String last, long teamId) {
        jdbc.sql("""
                INSERT INTO player (id, external_id, first_name, last_name, team_id)
                VALUES (?, ?, ?, ?, ?)
                """)
                .params(id, (int) id, first, last, teamId)
                .update();
    }

    private void game(long id, String date, boolean playoffs, String status,
            long home, int homePts, long visitor, int visitorPts) {
        jdbc.sql("""
                INSERT INTO game (id, external_id, game_date, season, postseason, status,
                home_team_id, home_team_score, visitor_team_id, visitor_team_score)
                VALUES (?, ?, ?, 2026, ?, ?, ?, ?, ?, ?)
                """)
                .params(id, (int) id, LocalDate.parse(date), playoffs, status,
                        home, homePts, visitor, visitorPts)
                .update();
    }

    private void line(long player, long game, long team, int pts, int reb, int ast, int threes) {
        jdbc.sql("""
                INSERT INTO player_game_stats (player_id, game_id, team_id, seconds_played,
                pts, reb, ast, stl, blk, fg3m)
                VALUES (?, ?, ?, 2000, ?, ?, ?, 1, 1, ?)
                """)
                .params(player, game, team, pts, reb, ast, threes)
                .update();
    }
}
