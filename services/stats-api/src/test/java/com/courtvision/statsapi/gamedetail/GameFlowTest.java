package com.courtvision.statsapi.gamedetail;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;

class GameFlowTest {

    static ScorePoint at(int home, int visitor) {
        return new ScorePoint(home, visitor);
    }

    @Test
    void from_noPlays_isAllZero() {
        assertThat(GameFlow.from(List.of())).isEqualTo(GameFlow.NONE);
    }

    @Test
    void from_countsLeadsRunsChangesAndTies() {
        GameFlow flow = GameFlow.from(List.of(
                at(0, 0),    // tip-off: not a tie
                at(2, 0),    // home leads, home run 2
                at(2, 0),    // a play that didn't score
                at(2, 3),    // visitor leads: lead change 1, visitor run 3
                at(2, 5),    // visitor run 5, visitor leads by 3
                at(5, 5),    // tied 1, home run 3
                at(7, 5),    // home leads again: lead change 2 (a tie between still counts)
                at(11, 5),   // home run 9, home leads by 6
                at(11, 7))); // visitor run 2

        assertThat(flow).isEqualTo(new GameFlow(6, 3, 9, 5, 2, 1));
    }

    @Test
    void from_aTieThenTheSameTeamAgain_isNotALeadChange() {
        GameFlow flow = GameFlow.from(List.of(at(2, 0), at(2, 2), at(4, 2)));

        assertThat(flow.leadChanges()).isZero();
        assertThat(flow.timesTied()).isEqualTo(1);
    }

    @Test
    void from_aScoreCorrection_startsTheRunsAgain() {
        GameFlow flow = GameFlow.from(List.of(at(3, 0), at(2, 0), at(4, 0)));

        assertThat(flow.homeLongestRun()).isEqualTo(3);  // 3, then reset, then 2
        assertThat(flow.homeBiggestLead()).isEqualTo(4);
    }

    @Test
    void from_bothScoresChangingAtOnce_endsBothRuns() {
        GameFlow flow = GameFlow.from(List.of(at(4, 0), at(6, 1), at(6, 3)));

        assertThat(flow.homeLongestRun()).isEqualTo(4);
        assertThat(flow.visitorLongestRun()).isEqualTo(3);  // 1, then 2 more in a row
    }
}
