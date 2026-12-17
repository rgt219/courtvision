package com.courtvision.statsapi.impact;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.courtvision.statsapi.season.CurrentSeason;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class ImpactCacheWarmerTest {

    ImpactSeasons seasons = mock(ImpactSeasons.class);
    CurrentSeason currentSeason = mock(CurrentSeason.class);
    ImpactCacheWarmer warmer = new ImpactCacheWarmer(seasons, currentSeason);

    @BeforeEach
    void season2026() {
        when(currentSeason.get()).thenReturn(2026);
    }

    @Test
    void run_atStartUp_refreshesTheCurrentSeason() {
        when(seasons.refresh(2026)).thenReturn(List.of());

        warmer.run(null);

        verify(seasons).refresh(2026);
    }

    @Test
    void hourly_refreshesTheCurrentSeason() {
        when(seasons.refresh(2026)).thenReturn(List.of());

        warmer.hourly();

        verify(seasons).refresh(2026);
    }

    @Test
    void run_whenTheDatabaseFails_doesNotStopTheApi() {
        when(seasons.refresh(2026)).thenThrow(new IllegalStateException("database down"));

        assertThatCode(() -> warmer.run(null)).doesNotThrowAnyException();
    }
}
