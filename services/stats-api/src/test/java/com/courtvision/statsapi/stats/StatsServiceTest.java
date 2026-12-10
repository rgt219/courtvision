package com.courtvision.statsapi.stats;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.courtvision.statsapi.common.ResourceNotFoundException;
import com.courtvision.statsapi.player.PlayerRepository;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class StatsServiceTest {

        @Mock
        StatsQueries queries;

        @Mock
        PlayerRepository players;

        @Mock
        TeamContextQueries context;

        @InjectMocks
        StatsService service;

        @Test
        void seasonAverages_unknownPlayer_throwsNotFound() {
                when(players.existsById(7L)).thenReturn(false);

                assertThatThrownBy(() -> service.seasonAverages(7L, 2025))
                                .isInstanceOf(ResourceNotFoundException.class)
                                .hasMessageContaining("Player 7 not found");

                verifyNoInteractions(queries);
        }

        @Test
        void seasonAverages_zeroGames_throwsNotFound() {
                when(players.existsById(7L)).thenReturn(true);
                when(queries.seasonAverages(7L, 2025)).thenReturn(new SeasonAverages(
                                0, null, null, null, null, null, null, null, null, null, null, null, null, null));

                assertThatThrownBy(() -> service.seasonAverages(7L, 2025))
                                .isInstanceOf(ResourceNotFoundException.class);
        }

        @Test
        void playerAdvanced_zeroGames_throwsNotFound() {
                when(players.existsById(7L)).thenReturn(true);
                when(context.playerAdvanced(7L, 2025)).thenReturn(new PlayerAdvanced(
                                0, null, null, null, null, null, null, null, null, null, null));

                assertThatThrownBy(() -> service.playerAdvanced(7L, 2025))
                                .isInstanceOf(ResourceNotFoundException.class)
                                .hasMessageContaining("advanced stats");
        }

}
