package com.courtvision.statsapi.trending;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoMoreInteractions;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class TrendingServiceTest {

    @Mock
    TrendingQueries queries;

    @InjectMocks
    TrendingService service;

    @Test
    void trending_theWeekEndsOnTheLastGameDay_andIsSevenDaysLong() {
        LocalDate last = LocalDate.parse("2026-12-30");
        LocalDate from = LocalDate.parse("2026-12-24");
        TrendingPlayer player = new TrendingPlayer(1, "Hot Hand", 1, "DEN", 3, 28,
                24.1, 15.2, 8.9, 31.0, 22.4);
        when(queries.lastGameDate(2026)).thenReturn(last);
        when(queries.players(2026, from, last, 2, 10)).thenReturn(List.of(player));

        Trending trending = service.trending(2026);

        assertThat(trending.from()).isEqualTo(from);
        assertThat(trending.to()).isEqualTo(last);
        assertThat(trending.players()).containsExactly(player);
    }

    @Test
    void trending_seasonWithNoGames_isEmpty_andAsksNothingMore() {
        when(queries.lastGameDate(2030)).thenReturn(null);

        Trending trending = service.trending(2030);

        assertThat(trending).isEqualTo(new Trending(null, null, List.of()));
        verify(queries).lastGameDate(2030);
        verifyNoMoreInteractions(queries);
    }
}
