package com.courtvision.statsapi.common;

import java.util.concurrent.TimeUnit;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.Cache;
import org.springframework.cache.CacheManager;
import org.springframework.context.annotation.Profile;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * Impact numbers are cached forever by season. Now that new games arrive every morning,
 * empty that cache once an hour so the next request works them out again from fresh data.
 * Not in the ingest job: a scheduler thread would keep it from exiting.
 */
@Component
@Profile("!ingest")
@EnableScheduling
class ImpactCacheRefresh {

    private static final Logger log = LoggerFactory.getLogger(ImpactCacheRefresh.class);

    private final CacheManager caches;

    ImpactCacheRefresh(CacheManager caches) {
        this.caches = caches;
    }

    @Scheduled(fixedRate = 1, initialDelay = 1, timeUnit = TimeUnit.HOURS)
    void clear() {
        Cache impact = caches.getCache("impact");
        if (impact != null) {
            impact.clear();
            log.debug("Cleared the impact cache");
        }
    }
}
