package com.courtvision.statsapi.stats;

public record SplitLine(
        String splitGroup, String label, int sortOrder,
        long gamesPlayed, long wins, long losses,
        Double minutesPerGame, Double pointsPerGame, Double reboundsPerGame,
        Double assistsPerGame, Double fieldGoalPct, Double threePointPct,
        Double freeThrowPct, Double trueShootingPct) {
}
