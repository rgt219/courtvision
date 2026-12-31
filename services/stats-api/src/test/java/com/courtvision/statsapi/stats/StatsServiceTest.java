package com.courtvision.statsapi.stats;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.courtvision.statsapi.common.ResourceNotFoundException;
import com.courtvision.statsapi.player.PlayerRepository;
import com.courtvision.statsapi.team.TeamRepository;
import java.util.List;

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

        @Mock
        TeamRepository teams;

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
                                0, null, null, null, null, null, null, null, null, null, null, null, null, null,
                                0, 0, 0, 0, 0, 0, 0));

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

        @Test
        void vsTeam_unknownTeam_throwsNotFound() {
                when(players.existsById(7L)).thenReturn(true);
                when(teams.existsById(99L)).thenReturn(false);

                assertThatThrownBy(() -> service.vsTeam(7L, 99L))
                                .isInstanceOf(ResourceNotFoundException.class)
                                .hasMessageContaining("Team 99 not found");

                verifyNoInteractions(queries);
        }

        @Test
        void vsTeam_neverPlayedThem_returnsZeroGames() {
                VsTeamLine none = new VsTeamLine(null, 0, 0, 0,
                                null, null, null, null, null, null, null, null);
                when(players.existsById(7L)).thenReturn(true);
                when(teams.existsById(3L)).thenReturn(true);
                when(queries.vsTeamCareer(7L, 3L)).thenReturn(none);
                when(queries.vsTeamSeasons(7L, 3L)).thenReturn(List.of());
                when(queries.vsTeamGames(7L, 3L)).thenReturn(List.of());

                HeadToHead result = service.vsTeam(7L, 3L);

                assertThat(result.career().gamesPlayed()).isZero();
                assertThat(result.games()).isEmpty();
        }

        @Test
        void career_unknownPlayer_throwsNotFound() {
                when(players.existsById(7L)).thenReturn(false);

                assertThatThrownBy(() -> service.career(7L))
                                .isInstanceOf(ResourceNotFoundException.class)
                                .hasMessageContaining("Player 7 not found");

                verifyNoInteractions(queries);
        }

        @Test
        void career_includesEveryTeamHePlayedFor() {
                CareerLine none = new CareerLine(null, null, 0, 0, 0, 0,
                                null, null, null, null, null, null, null, null, null, null,
                                0, 0, 0, 0, 0, 0);
                SeasonTeam den = new SeasonTeam(2025, 1L, "DEN", "Denver Nuggets", 2);
                when(players.existsById(7L)).thenReturn(true);
                when(queries.careerTotals(7L)).thenReturn(none);
                when(queries.careerSeasons(7L)).thenReturn(List.of());
                when(queries.careerTeams(7L)).thenReturn(List.of(den));

                assertThat(service.career(7L).teams()).containsExactly(den);
        }

        @Test
        void splits_unknownPlayer_throwsNotFound() {
                when(players.existsById(7L)).thenReturn(false);

                assertThatThrownBy(() -> service.splits(7L, 2025))
                                .isInstanceOf(ResourceNotFoundException.class)
                                .hasMessageContaining("Player 7 not found");

                verifyNoInteractions(queries);
        }

}
