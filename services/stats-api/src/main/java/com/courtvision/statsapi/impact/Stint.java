package com.courtvision.statsapi.impact;

public record Stint(
        long playerId, String player, long teamId, String team, long games, double minutes,
        double pts, double fgm, double fga, double fg3m, double ftm, double fta,
        double oreb, double dreb, double reb, double ast, double stl, double blk, double tov, double pf,
        double tmMinutes, double tmPts, double tmFga, double tmFta,
        double tmAst, double tmReb, double tmStl, double tmBlk, double tmPf, double poss) {

    public double floorShare() {
        return minutes / (tmMinutes / 5);
    }
}