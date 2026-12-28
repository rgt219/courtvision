package com.courtvision.statsapi.similar;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

import com.courtvision.statsapi.TestcontainersConfiguration;
import java.time.LocalDate;
import java.util.List;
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
@Import({ TestcontainersConfiguration.class, SimilarQueries.class })
class SimilarQueriesTest {

    static final long DEN = 1, LAL = 2, BOS = 3;
    static final long JOKIC = 10, HARDEN = 11, BENCH = 12, BIRD = 13;

    @Autowired
    JdbcClient jdbc;

    @Autowired
    SimilarQueries queries;

    @BeforeEach
    void seed() {
        team(DEN, "DEN");
        team(LAL, "LAL");
        team(BOS, "BOS");
        player(JOKIC, "Nikola", "Jokic");
        player(HARDEN, "James", "Harden");
        player(BENCH, "Deep", "Bench");
        player(BIRD, "Larry", "Bird");
        game(100, "2025-10-22", 2025, false, DEN, LAL);
        game(101, "2025-10-24", 2025, false, BOS, DEN);
        game(102, "2025-10-26", 2025, false, DEN, BOS);
        game(103, "2026-04-20", 2025, true, DEN, LAL);
        game(200, "1978-11-01", 1978, false, BOS, LAL);
        game(201, "1978-11-03", 1978, false, LAL, BOS);

        // player, game, team, secs, pts, reb, ast, stl, blk, fga, fg3a, fta
        line(JOKIC, 100, DEN, 2052, 30, 12, 10, 2, 1, 20, 6, 10);
        line(JOKIC, 101, DEN, 1800, 20, 8, 12, 1, 0, 15, 3, 4);
        line(JOKIC, 102, DEN, 0, 0, 0, 0, 0, 0, 0, 0, 0); // DNP
        line(JOKIC, 103, DEN, 2465, 50, 15, 9, 1, 2, 30, 8, 12); // playoffs
        // traded: one game for Los Angeles, then two for Boston
        line(HARDEN, 100, LAL, 2100, 28, 6, 9, 1, 1, 18, 9, 9);
        line(HARDEN, 101, BOS, 2000, 24, 5, 8, 2, 0, 17, 10, 6);
        line(HARDEN, 102, BOS, 2200, 32, 7, 11, 1, 1, 20, 11, 10);
        // 5 minutes a game: under the 12-minute minimum
        line(BENCH, 100, DEN, 300, 2, 1, 0, 0, 0, 1, 0, 0);
        line(BENCH, 101, DEN, 300, 0, 1, 1, 0, 0, 2, 1, 0);
        // before 1979-80
        line(BIRD, 200, BOS, 2400, 25, 10, 5, 2, 1, 20, 0, 5);
        line(BIRD, 201, BOS, 2400, 27, 11, 6, 1, 1, 21, 0, 6);
    }

    @Test
    void profiles_averageHisRegularSeasonGames() {
        List<SeasonProfile> profiles = queries.profiles(1979, 2, 12);

        SeasonProfile jokic = profiles.stream()
                .filter(p -> p.playerId() == JOKIC).findFirst().orElseThrow();
        assertThat(jokic.player()).isEqualTo("Nikola Jokic");
        assertThat(jokic.season()).isEqualTo(2025);
        assertThat(jokic.team()).isEqualTo("DEN");
        // the DNP and the playoff game don't count
        assertThat(jokic.gamesPlayed()).isEqualTo(2);
        assertThat(jokic.minutes()).isCloseTo(32.1, within(0.01));
        assertThat(jokic.points()).isCloseTo(25.0, within(0.01));
        assertThat(jokic.rebounds()).isCloseTo(10.0, within(0.01));
        assertThat(jokic.assists()).isCloseTo(11.0, within(0.01));
        assertThat(jokic.steals()).isCloseTo(1.5, within(0.01));
        assertThat(jokic.blocks()).isCloseTo(0.5, within(0.01));
        assertThat(jokic.threesAttempted()).isCloseTo(4.5, within(0.01));
        // 50 points / (2 × (35 + 0.44 × 14))
        assertThat(jokic.trueShootingPct()).isCloseTo(60.74, within(0.01));
    }

    @Test
    void profiles_aTradedSeason_isOneLine_withTheTeamOfMostGames() {
        List<SeasonProfile> profiles = queries.profiles(1979, 2, 12);

        SeasonProfile harden = profiles.stream()
                .filter(p -> p.playerId() == HARDEN).findFirst().orElseThrow();
        assertThat(harden.gamesPlayed()).isEqualTo(3);
        assertThat(harden.team()).isEqualTo("BOS");
        assertThat(harden.points()).isCloseTo(28.0, within(0.01));
    }

    @Test
    void profiles_leaveOutShortSeasons_fewMinutes_andOlderSeasons() {
        assertThat(queries.profiles(1979, 2, 12)).extracting(SeasonProfile::playerId)
                .containsExactly(JOKIC, HARDEN);
        assertThat(queries.profiles(1979, 3, 12)).extracting(SeasonProfile::playerId)
                .containsExactly(HARDEN);
        // from 1978 on, Bird's season is in, and comes first
        assertThat(queries.profiles(1978, 2, 12)).extracting(SeasonProfile::playerId)
                .containsExactly(BIRD, JOKIC, HARDEN);
    }

    private void team(long id, String abbreviation) {
        jdbc.sql("""
                INSERT INTO team (id, external_id, abbreviation, city, name, full_name)
                VALUES (?, ?, ?, ?, ?, ?)
                """)
                .params(id, (int) id, abbreviation, "City", abbreviation, abbreviation)
                .update();
    }

    private void player(long id, String first, String last) {
        jdbc.sql("""
                INSERT INTO player (id, external_id, first_name, last_name)
                VALUES (?, ?, ?, ?)
                """)
                .params(id, (int) id, first, last)
                .update();
    }

    private void game(long id, String date, int season, boolean postseason, long home,
            long visitor) {
        jdbc.sql("""
                INSERT INTO game (id, external_id, game_date, season, postseason, status,
                    home_team_id, visitor_team_id)
                VALUES (?, ?, ?, ?, ?, 'Final', ?, ?)
                """)
                .params(id, (int) id, LocalDate.parse(date), season, postseason,
                        home, visitor)
                .update();
    }

    private void line(long player, long game, long team, int secs, int pts, int reb,
            int ast, int stl, int blk, int fga, int fg3a, int fta) {
        jdbc.sql("""
                INSERT INTO player_game_stats (player_id, game_id, team_id, seconds_played,
                    pts, reb, ast, stl, blk, fga, fg3a, fta)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """)
                .params(player, game, team, secs, pts, reb, ast, stl, blk, fga, fg3a, fta)
                .update();
    }
}
