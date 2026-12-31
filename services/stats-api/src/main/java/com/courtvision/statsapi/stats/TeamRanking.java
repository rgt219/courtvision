package com.courtvision.statsapi.stats;

public record TeamRanking(
                long teamId, String team, String name, String conference,
                long gamesPlayed, long wins, long losses,
                Double netRating, Double offRating, Double defRating, Double pace,
                Double pointsPerGame, Double oppPointsPerGame, Double fg3Pct,
                Double assistsPerGame, Double reboundsPerGame, Double turnoversPerGame) {

}
