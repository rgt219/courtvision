package com.courtvision.statsapi.stats;

/** One career row (a season, or the career). The ...Games counts work as in SeasonAverages. */
public record CareerLine(
        Integer season, String team, long gamesPlayed,
        long points, long rebounds, long assists,
        Double minutesPerGame, Double pointsPerGame, Double reboundsPerGame,
        Double assistsPerGame, Double stealsPerGame, Double blocksPerGame,
        Double fieldGoalPct, Double threePointPct, Double freeThrowPct,
        Double trueShootingPct,
        long minutesGames, long reboundGames, long assistGames,
        long stealGames, long blockGames, long shotGames) {
}
