package com.courtvision.statsapi.ingestion;

import static org.assertj.core.api.Assertions.assertThat;

import com.courtvision.statsapi.ingestion.balldontlie.AdvancedStatDto;
import com.courtvision.statsapi.ingestion.balldontlie.StatDto.IdRef;
import java.util.List;
import org.junit.jupiter.api.Test;

class TeamGameTotalsTest {

    static AdvancedStatDto line(int team, Double paint, Double fastBreak,
            Double offTurnovers, Double secondChance) {
        return new AdvancedStatDto(new IdRef(team), paint, fastBreak, offTurnovers,
                secondChance);
    }

    @Test
    void from_addsUpEachTeamsPlayers_inTheOrderTeamsAppear() {
        List<TeamGameTotals> totals = TeamGameTotals.from(List.of(
                line(14, 10.0, 2.0, 4.0, 0.0),
                line(8, 6.0, 0.0, 2.0, 3.0),
                line(14, 8.0, 5.0, 0.0, 2.0)));

        assertThat(totals).containsExactly(
                new TeamGameTotals(14, 18, 7, 4, 2),
                new TeamGameTotals(8, 6, 0, 2, 3));
    }

    @Test
    void from_skipsMissingValues_andIsNullOnlyWhenAllAreMissing() {
        List<TeamGameTotals> totals = TeamGameTotals.from(List.of(
                line(8, 6.0, null, null, 1.0),
                line(8, null, null, null, 2.0)));

        assertThat(totals).containsExactly(new TeamGameTotals(8, 6, null, null, 3));
    }

    @Test
    void from_roundsDecimals_andIgnoresLinesWithoutATeam() {
        List<TeamGameTotals> totals = TeamGameTotals.from(List.of(
                line(8, 2.4, 1.0, 1.0, 1.0),
                line(8, 2.4, 1.0, 1.0, 1.0),
                new AdvancedStatDto(null, 50.0, 50.0, 50.0, 50.0)));

        assertThat(totals).containsExactly(new TeamGameTotals(8, 5, 2, 2, 2));
    }

    @Test
    void from_nothing_isNoTeams() {
        assertThat(TeamGameTotals.from(List.of())).isEmpty();
    }
}
