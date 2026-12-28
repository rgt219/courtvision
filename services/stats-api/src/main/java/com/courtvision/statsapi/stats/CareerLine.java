package com.courtvision.statsapi.stats;

public record CareerLine(
        Integer season, String team, long gamesPlayed,
        long points, long rebounds, long assists,
        Double minutesPerGame, Double pointsPerGame, Double reboundsPerGame,
        Double assistsPerGame, Double stealsPerGame, Double blocksPerGame,
        Double fieldGoalPct, Double threePointPct, Double freeThrowPct,
        Double trueShootingPct) {
}