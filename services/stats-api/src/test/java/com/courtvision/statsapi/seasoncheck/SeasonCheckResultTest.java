package com.courtvision.statsapi.seasoncheck;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;

class SeasonCheckResultTest {

    @Test
    void failedSeasons_eachOnce_oldestFirst() {
        SeasonCheckResult result = new SeasonCheckResult(48, List.of(
                new SeasonFailure(1995, "leaders table", "x"),
                new SeasonFailure(1980, "leaders table", "x"),
                new SeasonFailure(1980, "leaders STL", "x")), 90);

        assertThat(result.failedSeasons()).containsExactly(1980, 1995);
    }
}
