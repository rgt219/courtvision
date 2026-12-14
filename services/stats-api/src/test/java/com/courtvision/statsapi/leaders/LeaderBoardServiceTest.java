package com.courtvision.statsapi.leaders;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;
import com.courtvision.statsapi.common.PageResponse;
import com.courtvision.statsapi.impact.ImpactSeasons;
import com.courtvision.statsapi.impact.PlayerImpact;
import com.courtvision.statsapi.stats.SeasonLine;
import com.courtvision.statsapi.stats.StatsQueries;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;

@ExtendWith(MockitoExtension.class)
class LeaderBoardServiceTest {
    @Mock
    StatsQueries queries;
    @Mock
    ImpactSeasons impact;
    @InjectMocks
    LeaderBoardService service;

    // Made-up lines, small enough to check by hand: name, position, points,
    // rebounds, 3P%
    static SeasonLine line(long id, String name, String position, double pts, double reb, Double threePct) {
        return new SeasonLine(id, name, position, "DEN", 60, 34.0, pts, reb, 5.0, 1.0, 0.5,
                50.0, threePct, 80.0, 60.0);
    }

    @BeforeEach
    void season() {
        when(queries.seasonLines(2025, 20)).thenReturn(List.of(
                line(1, "Nikola Jokic", "C", 29.6, 12.9, 41.7),
                line(2, "Jamal Murray", "G", 25.4, 4.3, 42.5),
                line(3, "Aaron Gordon", "F", 16.2, 6.0, 37.9),
                line(4, "Christian Braun", "G-F", 16.2, 5.5, null), // no threes taken
                line(5, "Peyton Watson", "F", 11.1, 4.1, 33.3)));
        when(impact.forSeason(2025)).thenReturn(List.of(
                new PlayerImpact(1, "Nikola Jokic", "DEN", 60, 2100, 31.94, 9.0, 2.6, 11.62,
                        8.04)));
    }

    @Test
    void sortsByTheColumn_andRanksTiesTogether() {
        PageResponse<LeaderBoardRow> page = service.table(2025, 20, LeaderColumn.PTS,
                Sort.Direction.DESC, null, 0, 25);
        assertThat(page.content()).extracting(LeaderBoardRow::playerName).containsExactly(
                "Nikola Jokic", "Jamal Murray", "Aaron Gordon", "Christian Braun", "Peyton Watson");
        assertThat(page.content()).extracting(LeaderBoardRow::rank).containsExactly(1, 2, 3, 3,
                5);
    }

    @Test
    void putsMissingValuesLast_inEitherDirection() {
        var desc = service.table(2025, 20, LeaderColumn.FG3, Sort.Direction.DESC, null, 0,
                25).content();
        var asc = service.table(2025, 20, LeaderColumn.FG3, Sort.Direction.ASC, null, 0,
                25).content();
        assertThat(desc.get(0).playerName()).isEqualTo("Jamal Murray");
        assertThat(desc.get(4).playerName()).isEqualTo("Christian Braun");
        assertThat(asc.get(0).playerName()).isEqualTo("Peyton Watson");
        assertThat(asc.get(4).playerName()).isEqualTo("Christian Braun");
    }

    @Test
    void filtersByPosition_includingDualPositions() {
        var guards = service.table(2025, 20, LeaderColumn.PTS, Sort.Direction.DESC, "G", 0,
                25).content();
        assertThat(guards).extracting(LeaderBoardRow::playerName).containsExactly("Jamal Murray",
                "Christian Braun");
        assertThat(guards).extracting(LeaderBoardRow::rank).containsExactly(1, 2); // ranked among guards
    }

    @Test
    void slicesOnePage_andCountsEverything() {
        PageResponse<LeaderBoardRow> second = service.table(2025, 20, LeaderColumn.PTS,
                Sort.Direction.DESC, null, 1, 2);
        assertThat(second.content()).extracting(LeaderBoardRow::playerName)
                .containsExactly("Aaron Gordon", "Christian Braun");
        assertThat(second.totalElements()).isEqualTo(5);
        assertThat(second.totalPages()).isEqualTo(3);
    }

    @Test
    void joinsImpactStats_roundedToOneDecimal() {
        var rows = service.table(2025, 20, LeaderColumn.PER, Sort.Direction.DESC, null, 0,
                25).content();
        assertThat(rows.get(0).per()).isEqualTo(31.9);
        assertThat(rows.get(0).bpm()).isEqualTo(11.6);
        assertThat(rows.get(1).per()).isNull(); // no impact row for him in this test
    }
}
