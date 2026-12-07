package com.courtvision.statsapi.stats;

public record LeaderRow(
        long standing, long playerId, String playerName, String team,
        long gamesPlayed, Double statValue) {

}
