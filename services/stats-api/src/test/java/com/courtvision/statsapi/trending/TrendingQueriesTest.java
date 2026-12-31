package com.courtvision.statsapi.trending;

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
@Import({ TestcontainersConfiguration.class, TrendingQueries.class })
class TrendingQueriesTest {

    static final long DEN = 1, LAL = 2;
    static final long HOT = 10, COLD = 11, STEADY = 12, ONE_GAME = 13, FEW = 14;
    /** This week: the last game day and 6 days before it */
    static final LocalDate FROM = LocalDate.parse("2026-01-03");
    static final LocalDate TO = LocalDate.parse("2026-01-09");

    @Autowired
    JdbcClient jdbc;

    @Autowired
    TrendingQueries queries;

    /**
     * Games 1 to 10 on Dec 18 to 27 (earlier), 11 and 12 on Jan 5 and 9 (this week), and a
     * playoff game in April. Each line has only points, so its Game Score is its points.
     */
    @BeforeEach
    void seed() {
        team(DEN, "DEN");
        team(LAL, "LAL");
        player(HOT, "Hot", "Hand");
        player(COLD, "Cold", "Spell");
        player(STEADY, "Steady", "Eddie");
        player(ONE_GAME, "One", "Game");
        player(FEW, "Few", "Games");
        for (int g = 1; g <= 10; g++) {
            game(g, LocalDate.parse("2025-12-17").plusDays(g), false);
        }
        game(11, LocalDate.parse("2026-01-05"), false);
        game(12, TO, false);
        game(13, LocalDate.parse("2026-04-20"), true); // playoffs: ignored

        for (int g = 1; g <= 10; g++) {
            line(HOT, g, DEN, 10);
            line(COLD, g, DEN, 20);
            line(STEADY, g, DEN, 15);
            line(ONE_GAME, g, DEN, 12);
        }
        line(HOT, 11, DEN, 30);
        line(HOT, 12, DEN, 20);
        line(HOT, 13, DEN, 99);
        line(COLD, 11, LAL, 8); // traded: this week he plays for LAL
        line(COLD, 12, LAL, 8);
        line(STEADY, 11, DEN, 15);
        line(STEADY, 12, DEN, 15);
        line(ONE_GAME, 12, DEN, 40); // only 1 game this week
        for (int g = 8; g <= 12; g++) {
            line(FEW, g, DEN, g <= 10 ? 10 : 30); // only 5 games all season
        }
    }

    @Test
    void lastGameDate_isTheLastRegularSeasonDayWithBoxScores() {
        assertThat(queries.lastGameDate(2025)).isEqualTo(TO);
    }

    @Test
    void lastGameDate_seasonWithNoGames_isNull() {
        assertThat(queries.lastGameDate(2019)).isNull();
    }

    @Test
    void players_thisWeekAgainstEarlier_biggestJumpFirst() {
        List<TrendingPlayer> players = queries.players(2025, FROM, TO, 2, 10);

        assertThat(players).extracting(TrendingPlayer::name)
                .containsExactly("Hot Hand", "Steady Eddie", "Cold Spell");
        TrendingPlayer hot = players.getFirst();
        assertThat(hot.team()).isEqualTo("DEN");
        assertThat(hot.recentGames()).isEqualTo(2);
        assertThat(hot.earlierGames()).isEqualTo(10);
        assertThat(hot.recentGameScore()).isEqualTo(25.0); // 30 and 20; the playoffs' 99 is out
        assertThat(hot.earlierGameScore()).isEqualTo(10.0);
        assertThat(hot.jump()).isEqualTo(15.0);
        assertThat(hot.recentPoints()).isEqualTo(25.0);
        assertThat(hot.earlierPoints()).isEqualTo(10.0);
    }

    @Test
    void players_aTradedPlayer_showsHisNewestTeam() {
        TrendingPlayer cold = queries.players(2025, FROM, TO, 2, 10).getLast();

        assertThat(cold.name()).isEqualTo("Cold Spell");
        assertThat(cold.team()).isEqualTo("LAL");
        assertThat(cold.teamId()).isEqualTo(LAL);
        assertThat(cold.jump()).isEqualTo(-12.0);
    }

    @Test
    void players_tooFewGamesThisWeekOrAllSeason_areLeftOut() {
        assertThat(queries.players(2025, FROM, TO, 2, 10))
                .extracting(TrendingPlayer::playerId)
                .doesNotContain(ONE_GAME, FEW);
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
                INSERT INTO player (id, external_id, first_name, last_name, team_id)
                VALUES (?, ?, ?, ?, ?)
                """)
                .params(id, (int) id, first, last, DEN)
                .update();
    }

    private void game(long id, LocalDate date, boolean postseason) {
        jdbc.sql("""
                INSERT INTO game (id, external_id, game_date, season, postseason, status,
                    home_team_id, visitor_team_id)
                VALUES (?, ?, ?, 2025, ?, 'Final', ?, ?)
                """)
                .params(id, (int) id, date, postseason, DEN, LAL)
                .update();
    }

    /** A line with only points (and minutes): every other stat is 0. */
    private void line(long player, long game, long team, int pts) {
        jdbc.sql("""
                INSERT INTO player_game_stats (player_id, game_id, team_id, seconds_played,
                    pts, reb, oreb, dreb, ast, stl, blk, turnover, pf, fgm, fga, fg3m, fg3a,
                    ftm, fta)
                VALUES (?, ?, ?, 1800, ?, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0)
                """)
                .params(player, game, team, pts)
                .update();
    }
}
