package com.courtvision.statsapi.stats;

/**
 * A player's regular-season averages. Before 1979-80 some box scores are incomplete, so
 * each average is over the games that recorded that stat, and the ...Games counts say how
 * many that was (out of gamesPlayed). A count of 0 means the stat wasn't recorded at all.
 */
public record SeasonAverages(
        long gamesPlayed, Double minutesPerGame,
        Double pointsPerGame, Double reboundsPerGame, Double assistsPerGame,
        Double stealsPerGame, Double blocksPerGame, Double turnoversPerGame,
        Double fieldGoalPct, Double threePointPct, Double freeThrowPct,
        Double trueShootingPct, Double effectiveFgPct, Double pointsPer36,
        long minutesGames, long reboundGames, long assistGames,
        long stealGames, long blockGames, long turnoverGames, long shotGames) {

}
