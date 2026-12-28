package com.courtvision.statsapi.similar;

import java.util.List;

public record ScoredSeason(SeasonProfile profile, List<Double> zScores) {
}
