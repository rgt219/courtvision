package com.courtvision.statsapi.similar;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import org.junit.jupiter.api.Test;

class SimilarCacheWarmerTest {

    SimilarSeasons seasons = mock(SimilarSeasons.class);
    SimilarCacheWarmer warmer = new SimilarCacheWarmer(seasons);

    @Test
    void refresh_refillsTheCache() {
        when(seasons.refresh()).thenReturn(List.of());

        warmer.refresh();

        verify(seasons).refresh();
    }

    @Test
    void refresh_whenTheDatabaseFails_doesNotThrow() {
        when(seasons.refresh()).thenThrow(new IllegalStateException("database down"));

        assertThatCode(warmer::refresh).doesNotThrowAnyException();
    }
}
