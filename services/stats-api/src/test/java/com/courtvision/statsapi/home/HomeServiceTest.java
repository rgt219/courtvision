package com.courtvision.statsapi.home;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;
import com.courtvision.statsapi.game.Game;
import com.courtvision.statsapi.game.GameRepository;
import com.courtvision.statsapi.team.Team;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class HomeServiceTest {
    static final LocalDate TODAY = LocalDate.of(2026, 12, 15);
    @Mock
    GameRepository games;
    @Mock
    HomeQueries queries;
    @Mock
    SpotlightService spotlights;
    @InjectMocks
    HomeService service;

    @Test
    void home_findsLastNightAndAttachesRecords() {
        LocalDate lastNight = TODAY.minusDays(1);
        when(queries.records(2026)).thenReturn(Map.of(1L, new TeamRecord(21, 5)));
        when(games.latestFinalDate(lastNight)).thenReturn(Optional.of(lastNight));
        when(games.findByGameDateOrderByIdAsc(lastNight)).thenReturn(List.of(game(1L, 2L)));
        when(games.findByGameDateOrderByIdAsc(TODAY)).thenReturn(List.of());
        when(games.nextGameDate(TODAY)).thenReturn(Optional.empty());
        HomeResponse home = service.home(2026, TODAY);
        assertThat(home.previous().date()).isEqualTo(lastNight);
        HomeGame game = home.previous().games().get(0);
        assertThat(game.homeRecord()).isEqualTo(new TeamRecord(21, 5));
        assertThat(game.visitorRecord()).isEqualTo(TeamRecord.NONE); // no finals yet
        assertThat(home.current().games()).isEmpty();
        assertThat(home.next()).isNull();
    }

    @Test
    void facts_skipWhatHasNoDataYet() {
        when(queries.gameHigh("pts", 2026)).thenReturn(Optional.of(
                new HomeQueries.GameHigh("Luka Doncic", 52, "SAC", LocalDate.of(2026, 11, 12))));
        assertThat(service.facts(2026)).containsExactly(
                "Luka Doncic scored 52 against SAC on Nov 12, the most in a game this season.");
    }

    private static Game game(long homeId, long visitorId) {
        Game game = new Game(500);
        game.setHomeTeam(team(homeId));
        game.setVisitorTeam(team(visitorId));
        game.setStatus("Final");
        return game;
    }

    private static Team team(long id) {
        Team team = new Team((int) id);
        ReflectionTestUtils.setField(team, "id", id);
        return team;
    }
}
