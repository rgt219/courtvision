package com.courtvision.statsapi.leaders;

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
@Import({ TestcontainersConfiguration.class, SeasonQualifiers.class })
class SeasonQualifiersTest {

    @Autowired
    JdbcClient jdbc;

    @Autowired
    SeasonQualifiers qualifiers;

    @BeforeEach
    void seed() {
        jdbc.sql("""
                INSERT INTO team (id, external_id, abbreviation, city, name, full_name)
                VALUES (1, 1, 'BOS', 'Boston', 'Celtics', 'Boston Celtics'),
                       (2, 2, 'NYK', 'New York', 'Knicks', 'New York Knicks'),
                       (3, 3, 'PHW', 'Philadelphia', 'Warriors', 'Philadelphia Warriors')
                """).update();
    }

    @Test
    void forSeason_countsThatSeasonsTeams_notThirty() {
        // 1950-51 in miniature: three teams, 29 games each so far
        int id = 1;
        for (int i = 0; i < 29; i++) {
            game(id++, 1950, 1, 2, "Final");
            game(id++, 1950, 2, 3, "Final");
            game(id++, 1950, 3, 1, "Final");
        }
        game(id, 1950, 1, 3, "8:00 pm"); // not played yet: doesn't count

        assertThat(qualifiers.forSeason(1950)).isEqualTo(Qualifiers.FULL);
    }

    @Test
    void forSeason_noGames_isTheSmallestMinimum() {
        assertThat(qualifiers.forSeason(1949)).isEqualTo(Qualifiers.forTeamGames(0));
    }

    private void game(long id, int season, long home, long visitor, String status) {
        jdbc.sql("""
                INSERT INTO game (id, external_id, game_date, season, postseason, status,
                    home_team_id, visitor_team_id)
                VALUES (?, ?, ?, ?, FALSE, ?, ?, ?)
                """)
                .params(id, (int) id, LocalDate.of(season, 11, 1).plusDays(id), season,
                        status, home, visitor)
                .update();
    }
}
