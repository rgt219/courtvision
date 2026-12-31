package com.courtvision.statsapi.impact;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;

import org.junit.jupiter.api.Test;

class ImpactSeasonsTest {

    private final ImpactQueries queries = mock(ImpactQueries.class);
    private final ImpactSeasons seasons = new ImpactSeasons(queries);

    @Test
    void beforeTurnoversWereRecorded_hasNoImpactStats() {
        assertThat(seasons.forSeason(1976)).isEmpty();
        assertThat(seasons.refresh(1960)).isEmpty();
        verifyNoInteractions(queries);
    }
}
