package com.courtvision.statsapi.stats;

public record SeasonAverages(
        long gamesPlayed, Double minutesPerGame,
        Double pointsPerGame, Double reboundsPerGame, Double assistsPerGame,
        Double stealsPerGame, Double blocksPerGame, Double turnoversPerGame,
        Double fieldGoalPct, Double threePointPct, Double freeThrowPct,
        Double trueShootingPct, Double effectiveFgPct, Double pointsPer36) {

}
