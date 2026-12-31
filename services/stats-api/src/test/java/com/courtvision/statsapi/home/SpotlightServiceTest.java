package com.courtvision.statsapi.home;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import com.courtvision.statsapi.impact.ImpactMetric;
import com.courtvision.statsapi.impact.ImpactService;
import com.courtvision.statsapi.impact.PlayerImpact;
import com.courtvision.statsapi.leaders.Qualifiers;
import com.courtvision.statsapi.leaders.SeasonQualifiers;
import com.courtvision.statsapi.player.PlayerRepository;
import com.courtvision.statsapi.stats.LeaderRow;
import com.courtvision.statsapi.stats.LeaderStat;
import com.courtvision.statsapi.stats.SeasonAverages;
import com.courtvision.statsapi.stats.StatsService;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class SpotlightServiceTest {
    static final long LUKA = 1, SGA = 2, JOKIC = 3, WEMBY = 4, SARR = 5;
    @Mock
    StatsService stats;
    @Mock
    ImpactService impact;
    @Mock
    PlayerRepository players;
    @Mock
    SeasonQualifiers qualifiers;
    @InjectMocks
    SpotlightService service;

    @Test
    void spotlights_showThreeDifferentPlayers() {
        when(qualifiers.forSeason(2026)).thenReturn(Qualifiers.FULL);
        when(stats.leaders(LeaderStat.PTS, 2026, 20, 5)).thenReturn(List.of(
                row(1, LUKA, "Luka Doncic", 33.5),
                row(2, SGA, "Shai Gilgeous-Alexander", 31.1)));
        when(stats.leaders(LeaderStat.BLK, 2026, 20, 5)).thenReturn(List.of(
                row(1, WEMBY, "Victor Wembanyama", 3.1),
                row(2, SARR, "Alex Sarr", 2.0)));
        // Luka also leads VORP, so the all-rounder slide moves on to Jokic.
        when(impact.leaders(ImpactMetric.VORP, 2026, 500, 5)).thenReturn(List.of(
                impact(LUKA, "Luka Doncic", 4.0),
                impact(JOKIC, "Nikola Jokic", 3.8)));
        when(stats.seasonAverages(anyLong(), eq(2026)))
                .thenReturn(averages(9.0, 8.3));
        when(players.findById(anyLong())).thenReturn(Optional.empty());
        List<Spotlight> slides = service.spotlights(2026);
        assertThat(slides).extracting(Spotlight::playerId).containsExactly(LUKA, JOKIC, WEMBY);
        assertThat(slides.get(0).stats().get(2)).isEqualTo(new SpotStat("LEAD OVER #2", 2.4, 1,
                true));
        assertThat(slides.get(0).note()).isEqualTo("Leads Shai Gilgeous-Alexander by 2.4 points a game.");
        assertThat(slides.get(1).note()).startsWith("2nd in VORP");
        assertThat(slides.get(2).stats().get(2).value()).isEqualTo(1.1);
    }

    @Test
    void lead_aTieAtTheTop_showsRankNotAZeroLead() {
        List<LeaderRow> rows = List.of(row(1, LUKA, "Luka Doncic", 30.0), row(1, SGA, "Shai",
                30.0));
        assertThat(SpotlightService.lead(rows, rows.get(0)))
                .isEqualTo(new SpotStat("LEAGUE RANK", 1, 0, false));
        assertThat(SpotlightService.note(rows, rows.get(0), "points"))
                .isEqualTo("Tied for the league lead in points.");
    }

    @Test
    void ordinal_handlesTheTeens() {
        assertThat(List.of(1, 2, 3, 4, 11, 12, 13, 21, 22, 112))
                .extracting(SpotlightService::ordinal)
                .containsExactly("1st", "2nd", "3rd", "4th", "11th", "12th", "13th", "21st",
                        "22nd", "112th");
    }

    private static LeaderRow row(long standing, long id, String name, double value) {
        return new LeaderRow(standing, id, name, "TM", 25, value);
    }

    private static PlayerImpact impact(long id, String name, double vorp) {
        return new PlayerImpact(id, name, "TM", 25, 900, 25, 5, 2, 7, vorp);
    }

    private static SeasonAverages averages(double reb, double ast) {
        return new SeasonAverages(25, 35.0, 30.0, reb, ast, 1.0, 1.0, 3.0,
                0.5, 0.4, 0.8, 0.6, 0.55, 30.0, 25, 25, 25, 25, 25, 25, 25);
    }
}
