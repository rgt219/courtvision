package com.courtvision.statsapi.ingestion;

import static org.assertj.core.api.Assertions.assertThat;

import com.courtvision.statsapi.TestcontainersConfiguration;
import com.courtvision.statsapi.game.Game;
import com.courtvision.statsapi.ingestion.balldontlie.StatDto;
import com.courtvision.statsapi.ingestion.balldontlie.StatDto.IdRef;
import com.courtvision.statsapi.ingestion.balldontlie.TeamDto;
import com.courtvision.statsapi.player.Player;
import com.courtvision.statsapi.stats.PlayerGameStatsRepository;
import com.courtvision.statsapi.team.Team;
import com.courtvision.statsapi.team.TeamRepository;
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
@Import({ TestcontainersConfiguration.class, IngestionWriter.class })
class IngestionWriterTest {

    @Autowired
    IngestionWriter writer;

    @Autowired
    TeamRepository teams;

    @Autowired
    TestEntityManager em;

    @Autowired
    PlayerGameStatsRepository stats;

    @Test
    void saveTeams_twice_updatesInsteadOfDuplicating() {
        writer.saveTeams(List.of(teamDto("Boston Celtics")));
        writer.saveTeams(List.of(teamDto("Boston Celtics (renamed)")));

        assertThat(teams.findAll())
                .singleElement()
                .extracting(Team::getFullName)
                .isEqualTo("Boston Celtics (renamed)");
    }

    @Test
    void saveStats_twice_updatesTheSameLine() {
        seedJokicGame();

        writer.saveStats(List.of(line(246, "30", 25)));
        writer.saveStats(List.of(line(246, "34:12", 31))); // a stat correction

        assertThat(stats.findAll()).singleElement().satisfies(saved -> {
            assertThat(saved.getPts()).isEqualTo((short) 31);
            assertThat(saved.getSecondsPlayed()).isEqualTo(2052);
        });
    }

    @Test
    void saveStats_unknownPlayer_isSkipped() {
        seedJokicGame();

        int saved = writer.saveStats(List.of(line(246, "34:12", 31), line(99999, "10", 2)));

        assertThat(saved).isEqualTo(1);
        assertThat(stats.count()).isEqualTo(1);
    }

    private void seedJokicGame() {
        writer.saveTeams(List.of(
                new TeamDto(8, "West", "Northwest", "Denver", "Nuggets", "Denver Nuggets", "DEN"),
                new TeamDto(14, "West", "Pacific", "Los Angeles", "Lakers", "Los Angeles Lakers", "LAL")));
        Team den = teams.findByExternalId(8).orElseThrow();
        Team lal = teams.findByExternalId(14).orElseThrow();

        Player jokic = new Player(246);
        jokic.setFirstName("Nikola");
        jokic.setLastName("Jokic");
        jokic.setTeam(den);
        em.persist(jokic);

        Game game = new Game(5001);
        game.setGameDate(LocalDate.of(2025, 10, 22));
        game.setSeason((short) 2025);
        game.setHomeTeam(den);
        game.setVisitorTeam(lal);
        em.persist(game);
    }

    private static StatDto line(int playerExternalId, String min, int pts) {
        return new StatDto(1, min,
                null, null, null, null, null, null, null,
                null, null, null, null, null, null, null,
                pts, new IdRef(playerExternalId), new IdRef(8), new IdRef(5001));
    }

    private static TeamDto teamDto(String fullName) {
        return new TeamDto(2, "East", "Atlantic", "Boston", "Celtics", fullName, "BOS");
    }
}