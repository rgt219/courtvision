package com.courtvision.statsapi.impact;

import com.courtvision.statsapi.season.CurrentSeason;
import java.util.concurrent.TimeUnit;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@Profile("!ingest")
@EnableScheduling
class ImpactCacheWarmer implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(ImpactCacheWarmer.class);
    private final ImpactSeasons seasons;
    private final CurrentSeason currentSeason;

    ImpactCacheWarmer(ImpactSeasons seasons, CurrentSeason currentSeason) {
        this.seasons = seasons;
        this.currentSeason = currentSeason;
    }

    /** At start-up, while the load balancer is still checking the new task. */
    @Override
    public void run(ApplicationArguments args) {
        refresh("Warmed");
    }

    /** Every hour, so the morning's new games show up. */
    @Scheduled(fixedRate = 1, initialDelay = 1, timeUnit = TimeUnit.HOURS)
    void hourly() {
        refresh("Refreshed");
    }

    private void refresh(String done) {
        int season = currentSeason.get();
        long started = System.nanoTime();
        try {
            int players = seasons.refresh(season).size();
            long ms = (System.nanoTime() - started) / 1_000_000;
            log.info("{} the {} impact cache: {} players in {} ms",
                    done, season, players, ms);
        } catch (RuntimeException e) {
            // A cold cache is slow, not broken: never stop the API starting over it
            log.warn("Couldn't fill the {} impact cache; the first request will",
                    season, e);
        }
    }
}