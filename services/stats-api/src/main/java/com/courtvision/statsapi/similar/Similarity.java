package com.courtvision.statsapi.similar;

import java.util.List;

public record Similarity(
        List<String> stats, int minGames, int minMinutes,
        SimilarSeason player, List<SimilarSeason> matches) {
}