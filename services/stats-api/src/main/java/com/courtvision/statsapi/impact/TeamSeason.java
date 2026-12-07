package com.courtvision.statsapi.impact;

public record TeamSeason(
        long teamId, long games, double minutes,
        double pts, double oppPts, double fgm, double ast, double poss) {

    public double pace() {
        return 48 * poss / (minutes / 5);
    }

    public double offRating() {
        return 100 * pts / poss;
    }

    public double netRating() {
        return 100 * (pts - oppPts) / poss;
    }
}
