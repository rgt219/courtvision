package com.courtvision.statsapi.gamedetail;

/** One play as the game page shows it; team is an abbreviation, or null. */
public record PlayResponse(
        int seq, int period, String clock, Integer elapsedSeconds, String team,
        String type, String text, Integer homeScore, Integer visitorScore,
        boolean scoringPlay, Integer scoreValue) {
}
