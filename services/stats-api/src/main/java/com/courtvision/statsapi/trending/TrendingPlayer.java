package com.courtvision.statsapi.trending;

public record TrendingPlayer(
                long playerId, String name, long teamId, String team,
                long recentGames, long earlierGames,
                Double recentGameScore, Double earlierGameScore, Double jump,
                Double recentPoints, Double earlierPoints) {

}
