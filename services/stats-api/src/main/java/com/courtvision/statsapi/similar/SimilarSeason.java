package com.courtvision.statsapi.similar;

import java.util.List;

public record SimilarSeason(
        SeasonProfile profile, List<Double> zScores, double distance, int similarity) {
    static SimilarSeason of(ScoredSeason season, double distance) {
        return new SimilarSeason(season.profile(), season.zScores(), distance,
                SimilarMath.similarity(distance));
    }
}
