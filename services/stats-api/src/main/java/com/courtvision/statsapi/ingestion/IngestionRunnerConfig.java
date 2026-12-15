package com.courtvision.statsapi.ingestion;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

import com.courtvision.statsapi.season.Seasons;

@Configuration
@Profile("ingest")
class IngestionRunnerConfig {

    @Bean
    CommandLineRunner runIngestion(
            IngestionService ingestion,
            @Value("${courtvision.ingestion.steps:teams,players,games,stats}") String[] steps,
            @Value("${courtvision.ingestion.season:" + Seasons.CURRENT_TEXT + "}") int season,
            @Value("${courtvision.ingestion.max-pages:0}") int maxPages) {

        return args -> {
            List<String> selected = List.of(steps);
            if (selected.contains("teams")) {
                ingestion.ingestTeams();
            }
            if (selected.contains("players")) {
                ingestion.ingestPlayers(maxPages);
            }
            if (selected.contains("games")) {
                ingestion.ingestGames(season, maxPages);
            }
            if (selected.contains("stats")) {
                ingestion.ingestStats(season, maxPages);
            }
        };
    }
}