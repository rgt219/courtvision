package com.courtvision.statsapi.impact;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.junit.jupiter.SpringJUnitConfig;

/**
 * The cache annotations only work through Spring's proxy, so this test builds a tiny
 * Spring context: ImpactSeasons, a real in-memory cache, and fake queries that count calls.
 */
@SpringJUnitConfig(ImpactSeasonsCacheTest.Config.class)
class ImpactSeasonsCacheTest {

    @Configuration
    @EnableCaching
    @Import(ImpactSeasons.class)
    static class Config {
        @Bean
        CacheManager cacheManager() {
            return new ConcurrentMapCacheManager("impact");
        }
    }

    // A season with no games: enough to count how often the queries run
    static final LeagueTotals NO_GAMES =
            new LeagueTotals(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);

    @MockitoBean
    ImpactQueries queries;

    @Autowired
    ImpactSeasons seasons;

    @Autowired
    CacheManager caches;

    @BeforeEach
    void noGames() {
        when(queries.leagueTotals(anyInt())).thenReturn(NO_GAMES);
    }

    // Each test uses its own season: the cache lives as long as the context

    @Test
    void forSeason_twice_calculatesOnce() {
        seasons.forSeason(2024);
        seasons.forSeason(2024);

        verify(queries, times(1)).leagueTotals(2024);
    }

    @Test
    void refresh_alwaysCalculates_andFillsTheCache() {
        seasons.refresh(2025);
        seasons.refresh(2025);
        seasons.forSeason(2025);

        verify(queries, times(2)).leagueTotals(2025);
        assertThat(caches.getCache("impact").get(2025)).isNotNull();
    }
}
