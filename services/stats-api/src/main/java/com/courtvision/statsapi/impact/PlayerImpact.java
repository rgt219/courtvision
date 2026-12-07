package com.courtvision.statsapi.impact;

public record PlayerImpact(
        long playerId, String player, String team,
        long gamesPlayed, double minutes,
        double per, double obpm, double dbpm, double bpm, double vorp) {

}
