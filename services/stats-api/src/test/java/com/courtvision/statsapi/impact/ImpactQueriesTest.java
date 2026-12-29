package com.courtvision.statsapi.impact;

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
@Import({ TestcontainersConfiguration.class, ImpactQueries.class })
class ImpactQueriesTest {

    static final long DEN = 1, LAL = 2;
    static final long JOKIC = 10, DEN_BENCH = 11, LEBRON = 12, LAL_BENCH = 13;

    @Autowired
    JdbcClient jdbc;

    @Autowired
    ImpactQueries queries;

    @BeforeEach
    void seed() {
        team(DEN, "DEN");
        team(LAL, "LAL");
        player(JOKIC, "Nikola", "Jokic", DEN);
        player(DEN_BENCH, "DEN", "Bench", DEN);
        player(LEBRON, "LeBron", "James", LAL);
        player(LAL_BENCH, "LAL", "Bench", LAL);
        game(100, "2025-10-22", false, DEN, LAL);
        game(101, "2026-04-20", true, DEN, LAL); // playoffs: must be ignored

        // player, game, team, secs, pts, reb, oreb, dreb, ast, stl, blk, tov, pf, fgm,
        // fga, 3pm, 3pa, ftm, fta
        line(JOKIC, 100, DEN, 2160, 30, 13, 3, 10, 10, 2, 1, 4, 2, 11, 20, 2, 5, 6, 7);
        line(DEN_BENCH, 100, DEN, 12240, 85, 32, 7, 25, 17, 6, 4, 9, 16, 31, 68, 11, 30, 12, 15);
        line(LEBRON, 100, LAL, 2280, 28, 8, 1, 7, 9, 1, 1, 5, 2, 10, 21, 2, 6, 6, 8);
        line(LAL_BENCH, 100, LAL, 12120, 80, 37, 9, 28, 15, 6, 3, 9, 18, 30, 66, 10, 28, 10, 13);
        line(JOKIC, 101, DEN, 2700, 50, 15, 4, 11, 9, 1, 2, 2, 3, 18, 30, 4, 8, 10, 12);
        line(LEBRON, 101, LAL, 2600, 10, 5, 1, 4, 4, 0, 0, 6, 4, 4, 18, 0, 6, 2, 4);
    }

    @Test
    void leagueTotals_addUpBothTeamsRegularSeasonOnly() {
        LeagueTotals league = queries.leagueTotals(2025);

        assertThat(league.pts()).isEqualTo(223); // 115 + 108; the playoff game is ignored
        assertThat(league.ast()).isEqualTo(51);
        assertThat(league.teamMinutes()).isEqualTo(480); // two teams × 240
        assertThat(league.poss()).isCloseTo(197.09, within(0.01));
        assertThat(league.pace()).isCloseTo(98.5, within(0.1));
    }

    @Test
    void teamSeasons_oneRowPerTeam() {
        List<TeamSeason> teams = queries.teamSeasons(2025);

        assertThat(teams).hasSize(2);
        TeamSeason den = teams.stream().filter(t -> t.teamId() == DEN).findFirst().orElseThrow();
        assertThat(den.games()).isEqualTo(1);
        assertThat(den.fgm()).isEqualTo(42);
        assertThat(den.ast()).isEqualTo(27);
        assertThat(den.netRating()).isCloseTo(7.1, within(0.1));
    }

    @Test
    void stints_carryHisTotalsAndHisTeamsTotals() {
        Stint jokic = queries.stints(2025).stream()
                .filter(s -> s.playerId() == JOKIC).findFirst().orElseThrow();

        assertThat(jokic.player()).isEqualTo("Nikola Jokic");
        assertThat(jokic.team()).isEqualTo("DEN");
        assertThat(jokic.minutes()).isEqualTo(36);
        assertThat(jokic.pts()).isEqualTo(30);
        assertThat(jokic.tmAst()).isEqualTo(27);
        assertThat(jokic.tmReb()).isEqualTo(45);
        assertThat(jokic.floorShare()).isCloseTo(0.75, within(0.001));
    }

    /** Some 1980s and 1990s box scores never recorded a stat; the season must still load. */
    @Test
    void stints_statMissingFromEveryGame_countsAsZeroInsteadOfFailing() {
        jdbc.sql("""
                UPDATE player_game_stats
                SET stl = NULL, turnover = NULL, oreb = NULL, dreb = NULL
                WHERE player_id = ? AND game_id = 100
                """).param(JOKIC).update();

        List<Stint> stints = queries.stints(2025);

        assertThat(stints).hasSize(4);
        Stint jokic = stints.stream()
                .filter(s -> s.playerId() == JOKIC).findFirst().orElseThrow();
        assertThat(jokic.stl()).isZero();
        assertThat(jokic.tov()).isZero();
        assertThat(jokic.dreb()).isEqualTo(13); // all his rebounds: none are known to be offensive
        assertThat(ImpactMath.calculate(queries.leagueTotals(2025), queries.teamSeasons(2025), stints))
                .hasSize(4)
                .allSatisfy(impact -> assertThat(impact.bpm()).isFinite());
    }

    @Test
    void stints_missingDefensiveRebounds_areTotalMinusOffensive() {
        jdbc.sql("UPDATE player_game_stats SET dreb = NULL WHERE player_id = ? AND game_id = 100")
                .param(JOKIC).update();

        Stint jokic = queries.stints(2025).stream()
                .filter(s -> s.playerId() == JOKIC).findFirst().orElseThrow();

        assertThat(jokic.dreb()).isEqualTo(10); // 13 - 3
    }

    /** No shots recorded for a whole game: no possessions, so nothing to rate anyone by. */
    @Test
    void gameWithNoTeamStats_isLeftOutInsteadOfFailing() {
        jdbc.sql("UPDATE player_game_stats SET fga = NULL WHERE game_id = 100").update();

        assertThat(queries.stints(2025)).isEmpty();
        assertThat(queries.teamSeasons(2025)).isEmpty();
    }

    @Test
    void emptySeason_returnsZeroTotalsNotAnError() {
        assertThat(queries.leagueTotals(2019).isEmpty()).isTrue();
        assertThat(queries.stints(2019)).isEmpty();
    }

    private void team(long id, String abbreviation) {
        jdbc.sql("INSERT INTO team (id, external_id, abbreviation, city, name, full_name) VALUES (?, ?, ?, ?, ?, ?)")
                .params(id, (int) id, abbreviation, "City", abbreviation, abbreviation)
                .update();
    }

    private void player(long id, String first, String last, long teamId) {
        jdbc.sql("INSERT INTO player (id, external_id, first_name, last_name, team_id) VALUES (?, ?, ?, ?, ?)")
                .params(id, (int) id, first, last, teamId)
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

    private void line(long player, long game, long team, int secs, int pts, int reb, int oreb, int dreb,
            int ast, int stl, int blk, int tov, int pf, int fgm, int fga, int fg3m, int fg3a,
            int ftm, int fta) {
        jdbc.sql("""
                INSERT INTO player_game_stats (player_id, game_id, team_id, seconds_played, pts, reb, oreb, dreb,
                    ast, stl, blk, turnover, pf, fgm, fga, fg3m, fg3a, ftm, fta)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """)
                .params(player, game, team, secs, pts, reb, oreb, dreb, ast, stl, blk, tov, pf,
                        fgm, fga, fg3m, fg3a, ftm, fta)
                .update();
    }
}