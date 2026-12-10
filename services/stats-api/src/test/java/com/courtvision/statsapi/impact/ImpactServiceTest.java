package com.courtvision.statsapi.impact;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.courtvision.statsapi.common.ResourceNotFoundException;
import com.courtvision.statsapi.player.PlayerRepository;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
public class ImpactServiceTest {

    @Mock
    ImpactSeasons seasons;

    @Mock
    PlayerRepository players;

    @InjectMocks
    ImpactService service;

    static PlayerImpact impact(long id, String name, double minutes, double bpm) {
        return new PlayerImpact(id, name, "DEN", 40, minutes, 15.0, bpm / 2, bpm / 2, bpm, 1.0);
    }

    @Test
    void leaders_filtersByMinutesAndSortsByMetric() {
        when(seasons.forSeason(2025)).thenReturn(List.of(
                impact(1, "Starter", 2400, 4.0),
                impact(2, "Garbage-time hero", 120, 12.0),
                impact(3, "Star", 2800, 9.5)));

        List<PlayerImpact> leaders = service.leaders(ImpactMetric.BPM, 2025, 500, 10);

        assertThat(leaders).extracting(PlayerImpact::player).containsExactly("Star", "Starter");
    }

    @Test
    void player_existsButDidNotPlay_throwsNotFound() {
        when(players.existsById(7L)).thenReturn(true);
        when(seasons.forSeason(2025)).thenReturn(List.of(impact(1, "Someone else", 2000, 1.0)));

        assertThatThrownBy(() -> service.player(7L, 2025))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("impact stats");
    }
}
