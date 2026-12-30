package com.courtvision.statsapi.ingestion;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.courtvision.statsapi.ingestion.balldontlie.ApiResponse;
import com.courtvision.statsapi.ingestion.balldontlie.BalldontlieClient;
import com.courtvision.statsapi.ingestion.balldontlie.DateRange;
import com.courtvision.statsapi.ingestion.balldontlie.Meta;
import com.courtvision.statsapi.ingestion.balldontlie.ShotDto;
import java.util.List;
import org.junit.jupiter.api.Test;

class IngestionServiceDetailsTest {

    BalldontlieClient client = mock(BalldontlieClient.class);
    GameDetailWriter details = mock(GameDetailWriter.class);
    IngestionService service =
            new IngestionService(client, mock(IngestionWriter.class), details);

    static ShotDto shot(long id) {
        return new ShotDto(id, 246, 8, 1, "11:00", true, 2, "Layup", 1.0, 25.0, 2.0,
                "Restricted Area", "Center(C)", "Less Than 8 ft.");
    }

    @Test
    void ingestDetails_beforeTwentyTwentyFive_loadsNothing() {
        assertThat(service.ingestDetails(2024, DateRange.ALL)).isZero();

        verifyNoInteractions(client, details);
    }

    @Test
    void ingestDetails_followsTheShotPages_andSavesEachGame() {
        when(details.gamesToLoad(2026, DateRange.ALL))
                .thenReturn(List.of(new GameRef(100, 9001)));
        when(client.fetchPlays(9001)).thenReturn(List.of());
        when(client.fetchWinProbabilities(9001)).thenReturn(List.of());
        when(client.fetchShotsPage(9001, null))
                .thenReturn(new ApiResponse<>(List.of(shot(1)), new Meta(77, 100)));
        when(client.fetchShotsPage(9001, 77))
                .thenReturn(new ApiResponse<>(List.of(shot(2)), new Meta(null, 100)));

        assertThat(service.ingestDetails(2026, DateRange.ALL)).isEqualTo(1);

        verify(details).save(eq(100L), eq(List.of()), eq(List.of(shot(1), shot(2))),
                eq(List.of()));
    }

    @Test
    void ingestDetails_oneGameFailing_doesNotStopTheOthers() {
        when(details.gamesToLoad(2026, DateRange.ALL))
                .thenReturn(List.of(new GameRef(100, 9001), new GameRef(101, 9002)));
        when(client.fetchPlays(9001)).thenThrow(new IllegalStateException("502"));
        when(client.fetchPlays(9002)).thenReturn(List.of());
        when(client.fetchWinProbabilities(anyInt())).thenReturn(List.of());
        when(client.fetchShotsPage(anyInt(), any()))
                .thenReturn(new ApiResponse<>(List.of(), null));

        assertThat(service.ingestDetails(2026, DateRange.ALL)).isEqualTo(1);

        verify(details, never()).save(eq(100L), any(), any(), any());
        verify(details).save(eq(101L), any(), any(), any());
    }

    @Test
    void ingestDetails_noGamesToLoad_callsNothing() {
        when(details.gamesToLoad(anyInt(), any())).thenReturn(List.of());

        assertThat(service.ingestDetails(2026, DateRange.ALL)).isZero();

        verifyNoInteractions(client);
        verify(details, never()).save(anyLong(), any(), any(), any());
    }
}
