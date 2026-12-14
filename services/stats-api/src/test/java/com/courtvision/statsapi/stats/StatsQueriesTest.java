package com.courtvision.statsapi.stats;

import static org.assertj.core.api.Assertions.assertThat;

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
@Import({ TestcontainersConfiguration.class, StatsQueries.class })
class StatsQueriesTest {

    static final long DEN = 1, LAL = 2, BOS = 3;
    static final long JOKIC = 10, MURRAY = 11, LEBRON = 12;

    @Autowired
    JdbcClient jdbc;

    @Autowired
    StatsQueries queries;

    @BeforeEach
    void seed() {
        team(DEN, "DEN");
        team(LAL, "LAL");
        team(BOS, "BOS");
        player(JOKIC, "Nikola", "Jokic", DEN);
        player(MURRAY, "Jamal", "Murray", DEN);
        player(LEBRON, "LeBron", "James", LAL);
        game(100, "2025-10-22", false, DEN, LAL);
        game(101, "2025-10-24", false, BOS, DEN);
        game(102, "2025-10-26", false, DEN, BOS);
        game(103, "2026-04-20", true, DEN, LAL);

        // player, game, team, secs, pts, reb, oreb, dreb, ast, stl, blk, tov, pf, fgm,
        // fga, 3pm, 3pa, ftm, fta
        line(JOKIC, 100, DEN, 2052, 30, 12, 3, 9, 10, 2, 1, 3, 2, 10, 20, 2, 6, 8, 10);
        line(JOKIC, 101, DEN, 1800, 20, 8, 1, 7, 12, 1, 0, 4, 3, 8, 15, 0, 3, 4, 4);
        line(JOKIC, 102, DEN, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0); // DNP
        line(JOKIC, 103, DEN, 2465, 50, 15, 4, 11, 9, 1, 2, 2, 3, 18, 30, 4, 8, 10, 12); // playoffs
        line(MURRAY, 100, DEN, 1980, 25, 4, 1, 3, 6, 1, 0, 2, 2, 9, 18, 3, 7, 4, 4);
        line(MURRAY, 101, DEN, 2100, 25, 5, 0, 5, 7, 2, 1, 3, 1, 10, 19, 2, 6, 3, 3);
        line(LEBRON, 100, LAL, 2200, 40, 9, 2, 7, 8, 1, 1, 4, 2, 15, 25, 4, 8, 6, 7);
    }

    @Test
    void seasonAverages_useRegularSeasonGamesPlayed_andSeasonTotals() {
        SeasonAverages averages = queries.seasonAverages(JOKIC, 2025);

        assertThat(averages.gamesPlayed()).isEqualTo(2);
        assertThat(averages.pointsPerGame()).isEqualTo(25.0);
        assertThat(averages.minutesPerGame()).isEqualTo(32.1);
        assertThat(averages.trueShootingPct()).isEqualTo(60.7);
        assertThat(averages.effectiveFgPct()).isEqualTo(54.3);
        assertThat(averages.pointsPer36()).isEqualTo(28.0);
    }

    @Test
    void seasonAverages_noGamesThatSeason_returnsZeroGames() {
        assertThat(queries.seasonAverages(JOKIC, 2019).gamesPlayed()).isZero();
    }

    @Test
    void gameLog_addsOpponentGameScoreAndRollingAverage() {
        List<GameLogLine> log = queries.gameLog(JOKIC, 2025);

        assertThat(log).extracting(GameLogLine::gameDate)
                .containsExactly(LocalDate.of(2025, 10, 22), LocalDate.of(2025, 10, 24));
        assertThat(log).extracting(GameLogLine::opponent).containsExactly("LAL", "BOS");
        assertThat(log).extracting(GameLogLine::home).containsExactly(true, false);
        assertThat(log).extracting(GameLogLine::gameScore).containsExactly(29.9, 19.7);
        assertThat(log).extracting(GameLogLine::ptsLast5).containsExactly(30.0, 25.0);
    }

    @Test
    void leaders_points_respectsMinimumGames_andRanksTiesTogether() {
        List<LeaderRow> leaders = queries.leaders(LeaderStat.PTS, 2025, 2, 10);

        assertThat(leaders).extracting(LeaderRow::playerName)
                .containsExactly("Jamal Murray", "Nikola Jokic");
        assertThat(leaders).extracting(LeaderRow::standing).containsExactly(1L, 1L);
    }

    @Test
    void leaders_trueShooting_skipsPlayersWithoutFiveShotsAGame() {
        player(13, "Bench", "Big", LAL);
        line(13, 100, LAL, 600, 4, 3, 1, 2, 0, 0, 1, 0, 1, 2, 2, 0, 0, 0, 0); // 2 for 2: a perfect 100%

        List<LeaderRow> leaders = queries.leaders(LeaderStat.TS, 2025, 1, 10);

        assertThat(leaders).extracting(LeaderRow::playerName)
                .doesNotContain("Bench Big")
                .contains("Nikola Jokic", "Jamal Murray", "LeBron James");
        assertThat(leaders).extracting(LeaderRow::statValue).doesNotContainNull();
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

    @Test
    void teamPlayerStats_onlyThisTeamsRegularSeasonGames_bestScorerFirst() {
        List<TeamPlayerStats> rows = queries.teamPlayerStats(DEN, 2025);

        assertThat(rows).extracting(TeamPlayerStats::playerName).containsExactly("Jamal Murray",
                "Nikola Jokic");
        assertThat(rows).extracting(TeamPlayerStats::gamesPlayed).containsExactly(2L, 2L);
        assertThat(rows).extracting(TeamPlayerStats::pointsPerGame).containsExactly(25.0, 25.0);
    }

    @Test
    void teamPlayerStats_unknownTeam_isEmpty() {
        assertThat(queries.teamPlayerStats(999, 2025)).isEmpty();
    }

    @Test
    void seasonLines_countOnlyRegularSeasonGamesPlayed_andApplyTheMinimum() {
        List<SeasonLine> lines = queries.seasonLines(2025, 2);
        // LeBron played one game, so he's below the minimum of 2
        assertThat(lines).extracting(SeasonLine::playerName)
                .containsExactlyInAnyOrder("Nikola Jokic", "Jamal Murray");
        SeasonLine jokic = lines.stream().filter(l -> l.playerId() == JOKIC).findFirst().orElseThrow();
        assertThat(jokic.gamesPlayed()).isEqualTo(2); // the DNP and the playoff game don't count
        assertThat(jokic.pointsPerGame()).isEqualTo(25.0);
        assertThat(jokic.team()).isEqualTo("DEN");
    }

}