package com.courtvision.statsapi.game;

import static org.assertj.core.api.Assertions.assertThat;

import com.courtvision.statsapi.TestcontainersConfiguration;
import com.courtvision.statsapi.team.Team;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase.Replace;
import org.springframework.boot.jpa.test.autoconfigure.TestEntityManager;
import org.springframework.context.annotation.Import;

@DataJpaTest
@AutoConfigureTestDatabase(replace = Replace.NONE)
@Import(TestcontainersConfiguration.class)
public class GameRepositoryTest {

    @Autowired
    TestEntityManager em;

    @Autowired
    GameRepository games;

    @Test
    void finalSchedule_returnsHomeAndAwayGamesForThatSeason_oldestFirst() {
        Team bos = team(2, "BOS", "Boston Celtics");
        Team nyk = team(20, "NYK", "New York Knicks");
        Team lal = team(14, "LAL", "Los Angeles Lakers");

        game(1001, LocalDate.of(2025, 11, 2), 2025, nyk, bos);
        game(1000, LocalDate.of(2025, 10, 22), 2025, bos, nyk);
        game(1002, LocalDate.of(2024, 12, 25), 2024, bos, lal);
        game(1003, LocalDate.of(2025, 10, 25), 2025, nyk, lal);

        em.flush();
        em.clear();

        List<Game> schedule = games.findSchedule(bos.getId(), (short) 2025);

        assertThat(schedule).extracting(Game::getExternalId).containsExactly(1000, 1001);
    }

    private Team team(int externalId, String abbreviation, String fullName) {
        Team team = new Team(externalId);
        team.setAbbreviation(abbreviation);
        team.setCity("Test City");
        team.setName(abbreviation);
        team.setFullName(fullName);
        return em.persist(team);
    }

    private Game game(int externalId, LocalDate date, int season, Team home, Team visitor) {
        Game game = new Game(externalId);
        game.setGameDate(date);
        game.setSeason((short) season);
        game.setStatus("Final");
        game.setHomeTeam(home);
        game.setVisitorTeam(visitor);
        return em.persist(game);
    }
}
