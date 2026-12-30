package com.courtvision.statsapi.seasoncheck;

import java.util.List;

public record SeasonCheckResult(int seasonsChecked, List<SeasonFailure> failures,
        long seconds) {

    public List<Integer> failedSeasons() {
        return failures.stream().map(SeasonFailure::season).distinct().sorted().toList();
    }
}
