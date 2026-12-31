package com.courtvision.statsapi.stats;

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
@Import({ TestcontainersConfiguration.class, TeamContextQueries.class })
class TeamContextQueriesTest {

    static final long DEN = 1, LAL = 2;
    static final long JOKIC = 10, DEN_BENCH = 11, LEBRON = 12, LAL_BENCH = 13;

    @Autowired
    JdbcClient jdbc;

    @Autowired
    TeamContextQueries queries;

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
    void teamRatings_perHundredPossessions_rankedByNetRating() {
        List<TeamRating> ratings = queries.teamRatings(2025);

        assertThat(ratings).extracting(TeamRating::team).containsExactly("DEN", "LAL");
        TeamRating den = ratings.getFirst();
        assertThat(den.standing()).isEqualTo(1);
        assertThat(den.gamesPlayed()).isEqualTo(1);
        assertThat(den.wins()).isEqualTo(1);
        assertThat(den.losses()).isZero();
        assertThat(den.pace()).isCloseTo(98.5, within(0.1));
        assertThat(den.offRating()).isCloseTo(116.7, within(0.1));
        assertThat(den.defRating()).isCloseTo(109.6, within(0.1));
        assertThat(den.netRating()).isCloseTo(7.1, within(0.1));
        assertThat(ratings.get(1).netRating()).isCloseTo(-7.1, within(0.1));
    }

    @Test
    void teamRankings_ratingsAndPerGameNumbers_regularSeasonOnly() {
        List<TeamRanking> rankings = queries.teamRankings(2025);

        assertThat(rankings).extracting(TeamRanking::team).containsExactly("DEN", "LAL");
        TeamRanking den = rankings.getFirst();
        assertThat(den.gamesPlayed()).isEqualTo(1);
        assertThat(den.wins()).isEqualTo(1);
        assertThat(den.netRating()).isCloseTo(7.1, within(0.1));
        assertThat(den.offRating()).isCloseTo(116.7, within(0.1));
        assertThat(den.defRating()).isCloseTo(109.6, within(0.1));
        assertThat(den.pace()).isCloseTo(98.5, within(0.1));
        assertThat(den.pointsPerGame()).isEqualTo(115.0);
        assertThat(den.oppPointsPerGame()).isEqualTo(108.0);
        assertThat(den.fg3Pct()).isEqualTo(37.1); // 13 of 35
        assertThat(den.assistsPerGame()).isEqualTo(27.0);
        assertThat(den.reboundsPerGame()).isEqualTo(45.0);
        assertThat(den.turnoversPerGame()).isEqualTo(13.0);

        TeamRanking lal = rankings.get(1);
        assertThat(lal.losses()).isEqualTo(1);
        assertThat(lal.fg3Pct()).isEqualTo(35.3); // 12 of 34
        assertThat(lal.turnoversPerGame()).isEqualTo(14.0);
    }

    @Test
    void teamRankings_seasonWithNoGames_isEmpty() {
        assertThat(queries.teamRankings(2019)).isEmpty();
    }

    @Test
    void playerAdvanced_measuresHimAgainstHisTeamAndOpponent() {
        PlayerAdvanced jokic = queries.playerAdvanced(JOKIC, 2025);

        assertThat(jokic.gamesPlayed()).isEqualTo(1);
        assertThat(jokic.usagePct()).isCloseTo(32.6, within(0.1));
        assertThat(jokic.assistPct()).isCloseTo(48.8, within(0.1));
        assertThat(jokic.offReboundPct()).isCloseTo(8.9, within(0.1));
        assertThat(jokic.defReboundPct()).isCloseTo(29.6, within(0.1));
        assertThat(jokic.totalReboundPct()).isCloseTo(19.3, within(0.1));
        assertThat(jokic.stealPct()).isCloseTo(2.7, within(0.1));
        assertThat(jokic.blockPct()).isCloseTo(2.5, within(0.1));
        assertThat(jokic.turnoverPct()).isCloseTo(14.8, within(0.1));
        assertThat(jokic.efficiencyPerGame()).isCloseTo(42.0, within(0.1));
        assertThat(jokic.assistToTurnover()).isCloseTo(2.5, within(0.1));
    }

    @Test
    void playerAdvanced_noGamesThatSeason_returnsZeroGames() {
        assertThat(queries.playerAdvanced(JOKIC, 2019).gamesPlayed()).isZero();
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