package com.courtvision.statsapi.leaders;

/**
 * What a player needs to appear on the leaderboards: a number of games for per-game stats,
 * and minutes for impact stats. Like the NBA's own minimums, they grow with the season, so
 * the boards aren't empty in October.
 */
public record Qualifiers(int minGames, int minMinutes) {

    /** The full minimums, reached once teams have played about 29 games (late December). */
    public static final Qualifiers FULL = new Qualifiers(20, 500);

    static final double FULL_AT_TEAM_GAMES = 29;

    /** FULL, scaled by how many games the average team has played so far. */
    public static Qualifiers forTeamGames(double teamGames) {
        double share = Math.min(1, Math.max(0, teamGames) / FULL_AT_TEAM_GAMES);
        return new Qualifiers(
                Math.max(1, (int) Math.round(FULL.minGames() * share)),
                Math.max(50, (int) Math.round(FULL.minMinutes() * share)));
    }
}
