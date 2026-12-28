package com.courtvision.statsapi.similar;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.clearInvocations;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.cache.interceptor.SimpleKey;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.junit.jupiter.SpringJUnitConfig;

/** Like ImpactSeasonsCacheTest: the cache only works through Spring's proxy. */
@SpringJUnitConfig(SimilarSeasonsCacheTest.Config.class)
class SimilarSeasonsCacheTest {

    @Configuration
    @EnableCaching
    @Import(SimilarSeasons.class)
    static class Config {
        @Bean
        CacheManager cacheManager() {
            return new ConcurrentMapCacheManager("similar");
        }
    }

    @MockitoBean
    SimilarQueries queries;

    @Autowired
    SimilarSeasons seasons;

    @Autowired
    CacheManager caches;

    @BeforeEach
    void emptyCacheAndNoSeasons() {
        caches.getCache("similar").clear();
        clearInvocations(queries);
        when(queries.profiles(anyInt(), anyInt(), anyInt())).thenReturn(List.of());
    }

    @Test
    void all_twice_readsTheDatabaseOnce() {
        seasons.all();
        seasons.all();

        verify(queries, times(1)).profiles(1979, 10, 12);
    }

    @Test
    void refresh_alwaysReads_andFillsTheCacheForAll() {
        seasons.refresh();
        seasons.refresh();
        seasons.all();

        verify(queries, times(2)).profiles(1979, 10, 12);
        // a method without parameters is cached under SimpleKey.EMPTY
        assertThat(caches.getCache("similar").get(SimpleKey.EMPTY)).isNotNull();
    }
}
