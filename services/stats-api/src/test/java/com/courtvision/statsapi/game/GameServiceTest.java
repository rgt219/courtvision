package com.courtvision.statsapi.game;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.courtvision.statsapi.common.ResourceNotFoundException;
import com.courtvision.statsapi.stats.PlayerGameStatsRepository;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class GameServiceTest {

    @Mock
    GameRepository games;

    @Mock
    PlayerGameStatsRepository stats;

    @InjectMocks
    GameService service;

    @Test
    void boxScore_unknownGame_throwsNotFound() {
        when(games.existsById(99L)).thenReturn(false);

        assertThatThrownBy(() -> service.boxScore(99L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Game 99 not found");

        verifyNoInteractions(stats);
    }
}
