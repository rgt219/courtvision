package com.courtvision.statsapi.stats;

public record TeamPlayerStats(
                long playerId, String playerName, String position, String jerseyNumber,
                long gamesPlayed, Double minutesPerGame,
                Double pointsPerGame, Double reboundsPerGame, Double assistsPerGame,
                Double fieldGoalPct, Double threePointPct, Double trueShootingPct) {

}
