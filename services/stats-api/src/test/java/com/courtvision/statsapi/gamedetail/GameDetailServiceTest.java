package com.courtvision.statsapi.gamedetail;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.courtvision.statsapi.common.ResourceNotFoundException;
import com.courtvision.statsapi.game.GameRepository;
import java.util.List;
import org.junit.jupiter.api.Test;

class GameDetailServiceTest {

    GameRepository games = mock(GameRepository.class);
    GameDetailQueries queries = mock(GameDetailQueries.class);
    GameDetailService service = new GameDetailService(games, queries);

    @Test
    void plays_unknownGame_isNotFound() {
        when(games.existsById(99L)).thenReturn(false);

        assertThatThrownBy(() -> service.plays(99L))
                .isInstanceOf(ResourceNotFoundException.class);
        verifyNoInteractions(queries);
    }

    @Test
    void teamStats_unknownGame_isNotFound() {
        when(games.existsById(99L)).thenReturn(false);

        assertThatThrownBy(() -> service.teamStats(99L))
                .isInstanceOf(ResourceNotFoundException.class);
        verifyNoInteractions(queries);
    }

    @Test
    void flow_isWorkedOutFromTheScorePoints() {
        when(games.existsById(5L)).thenReturn(true);
        when(queries.scorePoints(5L)).thenReturn(List.of(
                new ScorePoint(2, 0), new ScorePoint(2, 3)));

        assertThat(service.flow(5L)).isEqualTo(new GameFlow(2, 1, 2, 3, 1, 0));
    }

    @Test
    void flow_aGameWithoutPlays_isAllZero() {
        when(games.existsById(5L)).thenReturn(true);
        when(queries.scorePoints(5L)).thenReturn(List.of());

        assertThat(service.flow(5L)).isEqualTo(GameFlow.NONE);
    }
}
