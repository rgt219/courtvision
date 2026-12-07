package com.courtvision.statsapi.stats;

public record TeamRating(
        long standing, long teamId, String team,
        long gamesPlayed, long wins, long losses,
        Double pace, Double offRating, Double defRating, Double netRating) {

}
