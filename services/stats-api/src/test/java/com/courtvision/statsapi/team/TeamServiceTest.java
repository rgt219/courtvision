package com.courtvision.statsapi.team;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.courtvision.statsapi.common.ResourceNotFoundException;
import com.courtvision.statsapi.game.GameRepository;
import com.courtvision.statsapi.player.PlayerRepository;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
public class TeamServiceTest {

    @Mock
    TeamRepository teams;

    @Mock
    PlayerRepository players;

    @Mock
    GameRepository games;

    TeamService service;

    @BeforeEach
    void setUp() {
        service = new TeamService(teams, players, games);
    }

    @Test
    void findById_existingTeam_returnsIt() {
        Team celtics = new Team(2);
        celtics.setFullName("Boston Celtics");
        when(teams.findById(14L)).thenReturn(Optional.of(celtics));
        TeamResponse result = service.findById(14L);

        assertThat(result.fullName()).isEqualTo("Boston Celtics");
    }

    @Test
    void findById_unknownTeam_throwNotFound() {
        when(teams.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.findById(99L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Team 99 not found");
    }

    @Test
    void roster_unknownTeam_throwsNotFound() {
        when(teams.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.roster(99L, (short) 2025))
                .isInstanceOf(ResourceNotFoundException.class);
        verify(players, never()).findByTeamIdOrderByLastNameAsc(any());
    }
}
