package com.courtvision.statsapi.impact;

public record LeagueTotals(
        double pts, double fgm, double fga, double ftm, double fta,
        double oreb, double reb, double ast, double pf, double tov,
        double poss, double teamMinutes) {

    public double pace() {
        return 48 * poss / (teamMinutes / 5);
    }

    public double offRating() {
        return 100 * pts / poss;
    }

    public boolean isEmpty() {
        return fga == 0;
    }
}
