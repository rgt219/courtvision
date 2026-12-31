package com.courtvision.statsapi.seasoncheck;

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
@Import({ TestcontainersConfiguration.class, SeasonCheckQueries.class })
class SeasonCheckQueriesTest {

    static final long BOS = 1, LAL = 2;
    static final long BIRD = 10, MCHALE = 11, MAGIC = 12;

    @Autowired
    JdbcClient jdbc;

    @Autowired
    SeasonCheckQueries queries;

    @BeforeEach
    void seed() {
        jdbc.sql("""
                INSERT INTO team (id, external_id, abbreviation, city, name, full_name)
                VALUES (1, 1, 'BOS', 'Boston', 'Celtics', 'Boston Celtics'),
                       (2, 2, 'LAL', 'Los Angeles', 'Lakers', 'Los Angeles Lakers')
                """).update();
        jdbc.sql("""
                INSERT INTO player (id, external_id, first_name, last_name, team_id)
                VALUES (10, 10, 'Larry', 'Bird', 1), (11, 11, 'Kevin', 'McHale', 1),
                       (12, 12, 'Magic', 'Johnson', 2)
                """).update();
        game(100, "1980-11-01", 1980, false);
        game(101, "1980-11-03", 1980, false);
        game(102, "1981-05-01", 1980, true); // playoffs: never counted
        game(200, "1985-11-01", 1985, false);
        game(300, "1979-11-01", 1979, true); // a season with playoff games only

        line(BIRD, 100, BOS, null); // steals not recorded
        line(BIRD, 101, BOS, null);
        line(BIRD, 102, BOS, null); // a playoff game: ignored
        line(MCHALE, 100, BOS, null);
        line(MCHALE, 101, BOS, 1); // complete
        line(MAGIC, 100, LAL, 2); // complete
        line(MAGIC, 200, LAL, null); // another season
    }

    @Test
    void seasons_haveRegularSeasonGames_oldestFirst() {
        assertThat(queries.seasons()).containsExactly(1980, 1985);
    }

    @Test
    void missingStats_countsRegularSeasonGamesWithANull_mostFirst() {
        assertThat(queries.missingStats(1980, 10)).containsExactly(
                new MissingStats(BIRD, "Larry Bird", 2),
                new MissingStats(MCHALE, "Kevin McHale", 1));
    }

    @Test
    void missingStats_keepsToTheLimit() {
        assertThat(queries.missingStats(1980, 1)).extracting(MissingStats::player)
                .containsExactly("Larry Bird");
    }

    @Test
    void missingStats_aCompleteSeason_isEmpty() {
        jdbc.sql("UPDATE player_game_stats SET stl = 0 WHERE stl IS NULL").update();

        assertThat(queries.missingStats(1980, 10)).isEmpty();
    }

    @Test
    void missingStats_beforeAStatWasRecorded_doesntCountIt() {
        game(400, "1972-11-01", 1972, false); // steals start in 1973-74
        line(BIRD, 400, BOS, null);

        assertThat(queries.missingStats(1972, 10)).isEmpty();
    }

    private void game(long id, String date, int season, boolean postseason) {
        jdbc.sql("""
                INSERT INTO game (id, external_id, game_date, season, postseason, status,
                    home_team_id, visitor_team_id)
                VALUES (?, ?, ?, ?, ?, 'Final', 1, 2)
                """)
                .params(id, (int) id, LocalDate.parse(date), season, postseason)
                .update();
    }

    /** A full line except steals, which is NULL when stl is null. */
    private void line(long player, long game, long team, Integer stl) {
        jdbc.sql("""
                INSERT INTO player_game_stats (player_id, game_id, team_id, seconds_played,
                    pts, reb, oreb, dreb, ast, stl, blk, turnover, pf,
                    fgm, fga, fg3m, fg3a, ftm, fta)
                VALUES (?, ?, ?, 2400, 20, 8, 2, 6, 5, ?, 1, 3, 2, 8, 16, 1, 3, 3, 4)
                """)
                .params(player, game, team, stl)
                .update();
    }
}
