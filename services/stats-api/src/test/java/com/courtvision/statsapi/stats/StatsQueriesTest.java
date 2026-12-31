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
        assertThat(log).extracting(GameLogLine::opponentId).containsExactly(LAL, BOS);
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

    /** Sets a seeded game's final score. */
    private void score(long game, int home, int visitor) {
        jdbc.sql("UPDATE game SET home_team_score = ?, visitor_team_score = ? WHERE id = ?")
                .params(home, visitor, game)
                .update();
    }

    /** A finished regular-season game in any season. */
    private void finalGame(long id, String date, int season, long home, long visitor,
            int homeScore, int visitorScore) {
        jdbc.sql("""
                INSERT INTO game (id, external_id, game_date, season, postseason, status,
                    home_team_id, visitor_team_id, home_team_score, visitor_team_score)
                VALUES (?, ?, ?, ?, FALSE, 'Final', ?, ?, ?, ?)
                """)
                .params(id, (int) id, LocalDate.parse(date), season, home, visitor,
                        homeScore, visitorScore)
                .update();
    }

    @Test
    void vsTeam_careerAndSeasons_regularSeasonOnly_newestSeasonFirst() {
        score(100, 120, 110); // DEN beat LAL at home
        finalGame(200, "2025-03-01", 2024, LAL, DEN, 115, 105); // a season earlier: LAL won
        line(JOKIC, 200, DEN, 2100, 24, 10, 2, 8, 8, 1, 1, 2, 3, 9, 18, 1, 4, 6, 6);

        VsTeamLine career = queries.vsTeamCareer(JOKIC, LAL);

        // games 100 and 200; game 103 is a playoff game, so it doesn't count
        assertThat(career.season()).isNull();
        assertThat(career.gamesPlayed()).isEqualTo(2);
        assertThat(career.wins()).isEqualTo(1);
        assertThat(career.losses()).isEqualTo(1);
        assertThat(career.minutesPerGame()).isEqualTo(34.6);
        assertThat(career.pointsPerGame()).isEqualTo(27.0);
        assertThat(career.reboundsPerGame()).isEqualTo(11.0);
        assertThat(career.assistsPerGame()).isEqualTo(9.0);
        assertThat(career.fieldGoalPct()).isEqualTo(50.0);
        assertThat(career.threePointPct()).isEqualTo(30.0);
        assertThat(career.freeThrowPct()).isEqualTo(87.5);

        List<VsTeamLine> seasons = queries.vsTeamSeasons(JOKIC, LAL);

        assertThat(seasons).extracting(VsTeamLine::season).containsExactly(2025, 2024);
        assertThat(seasons).extracting(VsTeamLine::wins).containsExactly(1L, 0L);
        assertThat(seasons).extracting(VsTeamLine::pointsPerGame)
                .containsExactly(30.0, 24.0);
    }

    @Test
    void vsTeam_games_newestFirst_fromHisSide() {
        score(100, 120, 110);
        finalGame(200, "2025-03-01", 2024, LAL, DEN, 115, 105);
        line(JOKIC, 200, DEN, 2100, 24, 10, 2, 8, 8, 1, 1, 2, 3, 9, 18, 1, 4, 6, 6);

        List<VsTeamGame> games = queries.vsTeamGames(JOKIC, LAL);

        assertThat(games).extracting(VsTeamGame::gameId).containsExactly(100L, 200L);
        assertThat(games).extracting(VsTeamGame::result).containsExactly("W", "L");
        assertThat(games).extracting(VsTeamGame::home).containsExactly(true, false);
        // his team's score first: DEN scored 105 in the loss
        assertThat(games).extracting(VsTeamGame::teamScore)
                .containsExactly((short) 120, (short) 105);
        assertThat(games).extracting(VsTeamGame::minutes).containsExactly("34:12", "35:00");
        assertThat(games.getFirst().gameScore()).isEqualTo(29.9);
    }

    @Test
    void vsTeam_gamesHePlayedForThatTeam_dontCount() {
        // Murray is traded to the Lakers and plays against Denver
        finalGame(300, "2026-01-10", 2025, LAL, DEN, 100, 90);
        line(MURRAY, 300, LAL, 1900, 18, 3, 0, 3, 5, 1, 0, 2, 2, 7, 16, 2, 6, 2, 2);

        assertThat(queries.vsTeamGames(MURRAY, DEN)).extracting(VsTeamGame::gameId)
                .containsExactly(300L);
        assertThat(queries.vsTeamCareer(MURRAY, DEN).wins()).isEqualTo(1);
        // against the Lakers: only game 100, when he still played for Denver
        assertThat(queries.vsTeamGames(MURRAY, LAL)).extracting(VsTeamGame::gameId)
                .containsExactly(100L);
    }

    @Test
    void vsTeam_neverPlayedThem_isZeroGamesNotAnError() {
        VsTeamLine career = queries.vsTeamCareer(JOKIC, DEN);

        assertThat(career.gamesPlayed()).isZero();
        assertThat(career.wins()).isZero();
        assertThat(career.losses()).isZero();
        assertThat(career.pointsPerGame()).isNull();
        assertThat(queries.vsTeamSeasons(JOKIC, DEN)).isEmpty();
        assertThat(queries.vsTeamGames(JOKIC, DEN)).isEmpty();
    }

    @Test
    void career_totalsAndSeasons_regularSeasonGamesPlayedOnly() {
        finalGame(200, "2025-03-01", 2024, LAL, DEN, 115, 105); // a season earlier
        line(JOKIC, 200, DEN, 2100, 24, 10, 2, 8, 8, 1, 1, 2, 3, 9, 18, 1, 4, 6, 6);

        CareerLine totals = queries.careerTotals(JOKIC);

        // games 100, 101 and 200: not the DNP (102) or the playoff game (103)
        assertThat(totals.season()).isNull();
        assertThat(totals.team()).isNull();
        assertThat(totals.gamesPlayed()).isEqualTo(3);
        assertThat(totals.points()).isEqualTo(74);
        assertThat(totals.pointsPerGame()).isEqualTo(24.7);
        assertThat(totals.assists()).isEqualTo(30);

        List<CareerLine> seasons = queries.careerSeasons(JOKIC);

        assertThat(seasons).extracting(CareerLine::season).containsExactly(2025, 2024);
        assertThat(seasons).extracting(CareerLine::gamesPlayed).containsExactly(2L, 1L);
        assertThat(seasons).extracting(CareerLine::team).containsExactly("DEN", "DEN");
    }

    @Test
    void career_aTradedPlayersSeason_listsBothTeams() {
        // Murray is traded to the Lakers in January
        finalGame(300, "2026-01-10", 2025, LAL, DEN, 100, 90);
        line(MURRAY, 300, LAL, 1900, 18, 3, 0, 3, 5, 1, 0, 2, 2, 7, 16, 2, 6, 2, 2);

        CareerLine season = queries.careerSeasons(MURRAY).getFirst();

        assertThat(season.team()).isEqualTo("DEN/LAL");
        assertThat(season.gamesPlayed()).isEqualTo(3);
    }

    @Test
    void career_noGamesYet_isZeroGamesNotAnError() {
        player(14, "Rookie", "Nobody", DEN);

        CareerLine totals = queries.careerTotals(14);

        assertThat(totals.gamesPlayed()).isZero();
        assertThat(totals.points()).isZero();
        assertThat(totals.pointsPerGame()).isNull();
        assertThat(queries.careerSeasons(14)).isEmpty();
    }

    @Test
    void careerTeams_aTradedSeason_mostGamesFirst() {
        // Murray is traded to the Lakers in January and plays one game for them
        finalGame(300, "2026-01-10", 2025, LAL, DEN, 100, 90);
        line(MURRAY, 300, LAL, 1900, 18, 3, 0, 3, 5, 1, 0, 2, 2, 7, 16, 2, 6, 2, 2);

        List<SeasonTeam> teams = queries.careerTeams(MURRAY);

        assertThat(teams).extracting(SeasonTeam::abbreviation).containsExactly("DEN", "LAL");
        assertThat(teams).extracting(SeasonTeam::gamesPlayed).containsExactly(2L, 1L);
        assertThat(teams).extracting(SeasonTeam::season).containsOnly(2025);
        assertThat(teams.getFirst().id()).isEqualTo(DEN);
    }

    @Test
    void careerTeams_aTie_goesToTheTeamHePlayedForLast() {
        // one game for Denver in October, one for Boston in January
        player(15, "Journey", "Man", BOS);
        line(15, 100, DEN, 1200, 8, 2, 0, 2, 1, 0, 0, 1, 1, 3, 7, 1, 3, 1, 2);
        finalGame(301, "2026-01-12", 2025, BOS, LAL, 101, 99);
        line(15, 301, BOS, 1300, 10, 3, 1, 2, 2, 1, 0, 0, 2, 4, 8, 2, 4, 0, 0);

        assertThat(queries.careerTeams(15)).extracting(SeasonTeam::abbreviation)
                .containsExactly("BOS", "DEN");
    }

    @Test
    void careerTeams_newestSeasonFirst_regularSeasonGamesPlayedOnly() {
        finalGame(200, "2025-03-01", 2024, LAL, DEN, 115, 105); // a season earlier
        line(JOKIC, 200, DEN, 2100, 24, 10, 2, 8, 8, 1, 1, 2, 3, 9, 18, 1, 4, 6, 6);

        List<SeasonTeam> teams = queries.careerTeams(JOKIC);

        assertThat(teams).extracting(SeasonTeam::season).containsExactly(2025, 2024);
        // 2025: games 100 and 101, not the DNP (102) or the playoff game (103)
        assertThat(teams).extracting(SeasonTeam::gamesPlayed).containsExactly(2L, 1L);
    }

    @Test
    void gameLog_hasTheScoreAndTheWholeShootingLine() {
        score(100, 120, 110); // DEN beat LAL at home
        score(101, 112, 104); // BOS beat DEN at home

        List<GameLogLine> log = queries.gameLog(JOKIC, 2025);

        assertThat(log).extracting(GameLogLine::gameId).containsExactly(100L, 101L);
        // his team's score first
        assertThat(log).extracting(GameLogLine::teamScore)
                .containsExactly((short) 120, (short) 104);
        assertThat(log).extracting(GameLogLine::opponentScore)
                .containsExactly((short) 110, (short) 112);
        GameLogLine first = log.getFirst();
        assertThat(List.of(first.fg3m(), first.fg3a(), first.ftm(), first.fta()))
                .containsExactly((short) 2, (short) 6, (short) 8, (short) 10);
    }

    /** The lines of one split group, in the order the query returned them. */
    private static List<SplitLine> group(List<SplitLine> lines, String group) {
        return lines.stream().filter(line -> line.splitGroup().equals(group)).toList();
    }

    @Test
    void splits_homeAndAway_winsAndLosses() {
        score(100, 120, 110); // DEN beat LAL at home: 30 points
        score(101, 112, 104); // lost at BOS: 20 points

        List<SplitLine> splits = queries.splits(JOKIC, 2025);

        List<SplitLine> location = group(splits, "location");
        assertThat(location).extracting(SplitLine::label).containsExactly("Home", "Away");
        assertThat(location).extracting(SplitLine::pointsPerGame).containsExactly(30.0, 20.0);
        assertThat(location.getFirst().wins()).isEqualTo(1);
        assertThat(location.getFirst().losses()).isZero();
        List<SplitLine> result = group(splits, "result");
        assertThat(result).extracting(SplitLine::label).containsExactly("Wins", "Losses");
        assertThat(result).extracting(SplitLine::gamesPlayed).containsExactly(1L, 1L);
    }

    @Test
    void splits_byMonth_inSeasonOrder_andByDaysOfRest() {
        finalGame(104, "2025-11-03", 2025, DEN, BOS, 115, 100); // 9 days after Oct 24
        line(JOKIC, 104, DEN, 2000, 25, 10, 2, 8, 9, 1, 1, 2, 2, 9, 17, 1, 3, 6, 7);
        finalGame(105, "2025-11-04", 2025, LAL, DEN, 99, 101); // the next night
        line(JOKIC, 105, DEN, 2100, 35, 11, 3, 8, 7, 2, 0, 3, 3, 13, 22, 2, 5, 7, 8);

        List<SplitLine> splits = queries.splits(JOKIC, 2025);

        List<SplitLine> month = group(splits, "month");
        assertThat(month).extracting(SplitLine::label).containsExactly("October", "November");
        assertThat(month).extracting(SplitLine::pointsPerGame).containsExactly(25.0, 30.0);
        // Oct 22 has no game before it; Oct 24 is one day after; Nov 3 nine; Nov 4 none
        List<SplitLine> rest = group(splits, "rest");
        assertThat(rest).extracting(SplitLine::label)
                .containsExactly("Back-to-back", "1 day", "3+ days");
        assertThat(rest).extracting(SplitLine::pointsPerGame).containsExactly(35.0, 20.0, 25.0);
    }

    @Test
    void splits_byConferenceAndOpponent_andNoResultWithoutAScore() {
        jdbc.sql("UPDATE team SET conference = 'West' WHERE id IN (1, 2)").update();
        jdbc.sql("UPDATE team SET conference = 'East' WHERE id = 3").update();

        List<SplitLine> splits = queries.splits(JOKIC, 2025);

        assertThat(group(splits, "conference")).extracting(SplitLine::label)
                .containsExactly("vs East", "vs West");
        assertThat(group(splits, "opponent")).extracting(SplitLine::label)
                .containsExactly("BOS", "LAL");
        // the seed games have no final score: neither a win nor a loss
        assertThat(group(splits, "result")).isEmpty();
        assertThat(splits).extracting(SplitLine::splitGroup).containsSubsequence(
                "location", "month", "rest", "conference", "opponent");
    }

    @Test
    void splits_anotherSeason_isEmpty() {
        assertThat(queries.splits(JOKIC, 2019)).isEmpty();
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

    /**
     * An old-era line (Phase 3B T8a): only the stats box scores had then, any of them
     * missing (null). Steals, blocks, turnovers, threes and the rebound split are NULL.
     */
    private void oldLine(long player, long game, long team, int secs, Integer pts, Integer reb,
            Integer ast, Integer fgm, Integer fga, Integer ftm, Integer fta, Integer pf) {
        jdbc.sql("""
                INSERT INTO player_game_stats (player_id, game_id, team_id, seconds_played,
                    pts, reb, ast, fgm, fga, ftm, fta, pf)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """)
                .params(player, game, team, secs, pts, reb, ast, fgm, fga, ftm, fta, pf)
                .update();
    }

    /** Four 1960-61 games: minutes recorded in one, and stats missing here and there. */
    private void oldSeason() {
        player(16, "Old", "Timer", DEN);
        finalGame(400, "1960-11-01", 1960, DEN, BOS, 120, 110);
        finalGame(401, "1960-11-03", 1960, BOS, DEN, 115, 118);
        finalGame(402, "1960-11-05", 1960, DEN, LAL, 101, 99);
        finalGame(403, "1960-11-07", 1960, LAL, DEN, 105, 100);
        // player, game, team, secs, pts, reb, ast, fgm, fga, ftm, fta, pf
        oldLine(16, 400, DEN, 0, 30, 20, null, 11, 25, 8, 10, 3);  // no minutes, no assists
        oldLine(16, 401, DEN, 2880, 40, null, 5, 15, 30, 10, 12, 4); // no rebounds
        oldLine(16, 402, DEN, 0, 10, 10, 3, null, null, null, null, 2); // no shots
        oldLine(16, 403, DEN, 0, 0, 0, 0, 0, 0, 0, 0, 0);           // did not play
    }

    @Test
    void seasonAverages_anOldSeason_countsGamesWithoutMinutes_andAveragesWhatWasRecorded() {
        oldSeason();

        SeasonAverages averages = queries.seasonAverages(16, 1960);

        assertThat(averages.gamesPlayed()).isEqualTo(3); // 403 has nothing: he didn't play
        assertThat(averages.pointsPerGame()).isEqualTo(26.7);
        assertThat(averages.reboundsPerGame()).isEqualTo(15.0); // (20 + 10) / 2
        assertThat(averages.reboundGames()).isEqualTo(2);
        assertThat(averages.assistsPerGame()).isEqualTo(4.0);
        assertThat(averages.assistGames()).isEqualTo(2);
        assertThat(averages.minutesPerGame()).isEqualTo(48.0); // the one game with minutes
        assertThat(averages.minutesGames()).isEqualTo(1);
        assertThat(averages.pointsPer36()).isEqualTo(30.0); // 40 points in 48 minutes
        assertThat(averages.stealsPerGame()).isNull();
        assertThat(averages.stealGames()).isZero();
        // 70 points from the games with shots (not 80) over 55 tries and 22 free throws
        assertThat(averages.trueShootingPct()).isEqualTo(54.1);
        assertThat(averages.shotGames()).isEqualTo(2);
    }

    @Test
    void gameLog_anOldSeason_hasNoMinutesWhereNoneWereRecorded() {
        oldSeason();

        List<GameLogLine> log = queries.gameLog(16, 1960);

        assertThat(log).extracting(GameLogLine::minutes).containsExactly(null, "48:00", null);
    }

    @Test
    void career_anOldSeason_countsGamesPerStat() {
        oldSeason();

        CareerLine totals = queries.careerTotals(16);

        assertThat(totals.gamesPlayed()).isEqualTo(3);
        assertThat(totals.rebounds()).isEqualTo(30);
        assertThat(totals.reboundGames()).isEqualTo(2);
        assertThat(totals.minutesGames()).isEqualTo(1);
        assertThat(totals.blockGames()).isZero();
        assertThat(totals.shotGames()).isEqualTo(2);
    }
}
