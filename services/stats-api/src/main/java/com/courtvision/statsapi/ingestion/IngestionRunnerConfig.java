package com.courtvision.statsapi.ingestion;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.time.ZoneId;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.context.ApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import com.courtvision.statsapi.ingestion.balldontlie.DateRange;
import com.courtvision.statsapi.season.Seasons;
import com.courtvision.statsapi.seasoncheck.SeasonCheck;
import com.courtvision.statsapi.seasoncheck.SeasonCheckReport;

@Configuration
@Profile("ingest")
class IngestionRunnerConfig {

    private static final Logger log = LoggerFactory.getLogger(IngestionRunnerConfig.class);
    private static final ZoneId EASTERN = ZoneId.of("America/New_York");

    @Bean
    CommandLineRunner runIngestion(
            IngestionService ingestion,
            SeasonCheck seasonCheck,
            SeasonCheckReport seasonCheckReport,
            ApplicationContext context,
            @Value("${courtvision.ingestion.steps:"
                    + "teams,players,games,stats,details,teamstats,check}")
            String[] steps,
            @Value("${courtvision.ingestion.season:0}") int seasonSetting,
            @Value("${courtvision.ingestion.days-back:0}") int daysBack,
            @Value("${courtvision.ingestion.max-pages:0}") int maxPages,
            @Value("${courtvision.ingestion.from-season:0}") int fromSeason,
            @Value("${courtvision.ingestion.to-season:0}") int toSeason) {

        return args -> {
            LocalDate today = LocalDate.now(EASTERN);
            // A backfill loads whole past seasons; otherwise it's one season, as before
            boolean backfill = fromSeason > 0;
            int lastSeason = toSeason > 0 ? toSeason : fromSeason;
            List<Integer> seasons = backfill
                    ? new SeasonRange(fromSeason, lastSeason).newestFirst()
                    : List.of(seasonSetting > 0 ? seasonSetting : Seasons.forDate(today));
            DateRange games = !backfill && daysBack > 0
                    ? new DateRange(today.minusDays(daysBack), today.plusDays(7))
                    : DateRange.ALL;
            DateRange stats = !backfill && daysBack > 0
                    ? new DateRange(today.minusDays(daysBack), today)
                    : DateRange.ALL;
            log.info("Ingesting seasons {}: games {}, box scores {}",
                    seasons, games, stats);

            List<String> selected = List.of(steps);
            Instant jobStarted = Instant.now();
            int gamesSaved = 0;
            int linesSaved = 0;
            if (selected.contains("teams")) {
                ingestion.ingestTeams();
            }
            if (selected.contains("players")) {
                ingestion.ingestPlayers(maxPages);
            }
            for (int season : seasons) {
                Instant started = Instant.now();
                if (selected.contains("games")) {
                    gamesSaved += ingestion.ingestGames(season, games, maxPages);
                }
                if (selected.contains("stats")) {
                    linesSaved += ingestion.ingestStats(season, stats, maxPages);
                }
                // Plays, shots and win probability, for the same days as the box scores
                if (selected.contains("details")) {
                    ingestion.ingestDetails(season, stats);
                }
                if (selected.contains("teamstats")) {
                    ingestion.ingestTeamStats(season, stats);
                }
                long seconds = Duration.between(started, Instant.now()).toSeconds();
                log.info("Season {} done in {} s", season, seconds);

            }
            long jobSeconds = Duration.between(jobStarted, Instant.now()).toSeconds();

            IngestionMetrics.publish(new IngestionRun(gamesSaved, linesSaved, jobSeconds));

            log.info("Ingestion done");
            // After the import, so the check sees today's data; not counted in its duration
            if (selected.contains("check")) {
                seasonCheckReport.publish(seasonCheck.runAll());
            }
            // A job must end when its work is done, or the next one starts
            // beside it. Close Spring, then stop the JVM with exit code 0.
            System.exit(SpringApplication.exit(context));
        };
    }
}