package com.courtvision.statsapi.similar;

import java.util.concurrent.TimeUnit;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Profile;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@Profile("!ingest")
class SimilarCacheWarmer {
    private static final Logger log = LoggerFactory.getLogger(SimilarCacheWarmer.class);
    private final SimilarSeasons seasons;

    SimilarCacheWarmer(SimilarSeasons seasons) {
        this.seasons = seasons;
    }

    @Scheduled(fixedRate = 1, timeUnit = TimeUnit.HOURS)
    void refresh() {
        long started = System.nanoTime();
        try {
            int count = seasons.refresh().size();
            long ms = (System.nanoTime() - started) / 1_000_000;
            log.info("Filled the similarity cache: {} seasons in {} ms", count, ms);
        } catch (RuntimeException e) {
            log.warn("Couldn't fill the similarity cache; the first request will", e);
        }
    }

}
