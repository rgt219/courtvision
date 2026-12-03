package com.courtvision.statsapi.ingestion;

import static org.assertj.core.api.Assertions.assertThat;

import com.courtvision.statsapi.TestcontainersConfiguration;
import com.courtvision.statsapi.ingestion.balldontlie.TeamDto;
import com.courtvision.statsapi.team.Team;
import com.courtvision.statsapi.team.TeamRepository;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase.Replace;
import org.springframework.context.annotation.Import;

@DataJpaTest
@AutoConfigureTestDatabase(replace = Replace.NONE)
@Import({ TestcontainersConfiguration.class, IngestionWriter.class })
public class IngestionWriterTest {

    @Autowired
    IngestionWriter writer;

    @Autowired
    TeamRepository teams;

    @Test
    void saveTeams_twice_updatesInsteadOfDuplicating() {
        writer.saveTeams(List.of(teamDto("Boston Celtics")));
        writer.saveTeams(List.of(teamDto("Boston Celtics (renamed)")));

        assertThat(teams.findAll())
                .singleElement()
                .extracting(Team::getFullName)
                .isEqualTo("Boston Celtics (renamed)");
    }

    private static TeamDto teamDto(String fullName) {
        return new TeamDto(2, "East", "Atlantic", "Boston", "Celtics", fullName, "BOS");
    }
}
