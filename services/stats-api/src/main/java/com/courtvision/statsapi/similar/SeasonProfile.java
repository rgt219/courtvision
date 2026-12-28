package com.courtvision.statsapi.similar;

public record SeasonProfile(
        long playerId, String player, int season, String team, long gamesPlayed,
        double minutes, double points, double rebounds, double assists,
        double steals, double blocks, double threesAttempted, double trueShootingPct) {
}