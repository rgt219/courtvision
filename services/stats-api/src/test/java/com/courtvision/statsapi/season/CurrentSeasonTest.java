package com.courtvision.statsapi.season;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.courtvision.statsapi.game.GameRepository;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class CurrentSeasonTest {

    // 3 AM UTC on Dec 16 is still Dec 15 in New York
    static final Instant NIGHT = Instant.parse("2026-12-16T03:00:00Z");

    @Test
    void get_usesTheEasternDate_andAsksTheDatabaseOnlyOnceInTenMinutes() {
        GameRepository games = mock(GameRepository.class);
        when(games.seasonOn(any())).thenReturn(Optional.of((short) 2026));
        CurrentSeason season = new CurrentSeason(games, Clock.fixed(NIGHT, ZoneOffset.UTC));

        assertThat(season.get()).isEqualTo(2026);
        assertThat(season.get()).isEqualTo(2026);

        verify(games, times(1)).seasonOn(LocalDate.of(2026, 12, 15));
    }

    @Test
    void get_fallsBackToTheConstant_whenThereAreNoGames() {
        GameRepository games = mock(GameRepository.class);
        when(games.seasonOn(any())).thenReturn(Optional.empty());

        assertThat(new CurrentSeason(games, Clock.fixed(NIGHT, ZoneOffset.UTC)).get())
                .isEqualTo(Seasons.CURRENT);
    }

    @Test
    void or_prefersTheSeasonAskedFor() {
        GameRepository games = mock(GameRepository.class);
        CurrentSeason season = new CurrentSeason(games, Clock.fixed(NIGHT, ZoneOffset.UTC));

        assertThat(season.or(2024)).isEqualTo(2024);
    }
}
