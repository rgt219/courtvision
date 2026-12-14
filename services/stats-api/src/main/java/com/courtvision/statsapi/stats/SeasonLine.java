package com.courtvision.statsapi.stats;

public record SeasonLine(
        long playerId, String playerName, String position, String team, long gamesPlayed,
        Double minutesPerGame, Double pointsPerGame, Double reboundsPerGame, Double assistsPerGame,
        Double stealsPerGame, Double blocksPerGame,
        Double fieldGoalPct, Double threePointPct, Double freeThrowPct, Double trueShootingPct) {
}