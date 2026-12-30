package com.courtvision.statsapi.ingestion;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.courtvision.statsapi.ingestion.balldontlie.AdvancedStatDto;
import com.courtvision.statsapi.ingestion.balldontlie.ApiResponse;
import com.courtvision.statsapi.ingestion.balldontlie.BalldontlieClient;
import com.courtvision.statsapi.ingestion.balldontlie.DateRange;
import com.courtvision.statsapi.ingestion.balldontlie.Meta;
import com.courtvision.statsapi.ingestion.balldontlie.StatDto.IdRef;
import java.util.List;
import org.junit.jupiter.api.Test;

class IngestionServiceTeamStatsTest {

    BalldontlieClient client = mock(BalldontlieClient.class);
    GameDetailWriter details = mock(GameDetailWriter.class);
    IngestionService service =
            new IngestionService(client, mock(IngestionWriter.class), details);

    static AdvancedStatDto paint(int team, double points) {
        return new AdvancedStatDto(new IdRef(team), points, null, null, null);
    }

    @Test
    void ingestTeamStats_beforeTwentyTwentyFive_loadsNothing() {
        assertThat(service.ingestTeamStats(2024, DateRange.ALL)).isZero();

        verifyNoInteractions(client, details);
    }

    @Test
    void ingestTeamStats_followsThePages_andSavesTheTeamTotals() {
        when(details.gamesWithoutTeamStats(2026, DateRange.ALL))
                .thenReturn(List.of(new GameRef(100, 9001)));
        when(client.fetchAdvancedStatsPage(9001, null))
                .thenReturn(new ApiResponse<>(List.of(paint(8, 10)), new Meta(5, 100)));
        when(client.fetchAdvancedStatsPage(9001, 5))
                .thenReturn(new ApiResponse<>(List.of(paint(8, 6)), null));

        assertThat(service.ingestTeamStats(2026, DateRange.ALL)).isEqualTo(1);

        verify(details).saveTeamStats(100L,
                List.of(new TeamGameTotals(8, 16, null, null, null)));
    }

    @Test
    void ingestTeamStats_oneGameFailing_doesNotStopTheOthers() {
        when(details.gamesWithoutTeamStats(2026, DateRange.ALL))
                .thenReturn(List.of(new GameRef(100, 9001), new GameRef(101, 9002)));
        when(client.fetchAdvancedStatsPage(9001, null))
                .thenThrow(new IllegalStateException("502"));
        when(client.fetchAdvancedStatsPage(9002, null))
                .thenReturn(new ApiResponse<>(List.of(), null));

        assertThat(service.ingestTeamStats(2026, DateRange.ALL)).isEqualTo(1);

        verify(details, never()).saveTeamStats(eq(100L), any());
        verify(details).saveTeamStats(anyLong(), eq(List.of()));
    }
}
