package com.courtvision.statsapi.stats;

import java.time.LocalDate;

public record VsTeamGame(
        long gameId, LocalDate gameDate, int season, boolean home, String result,
        Short teamScore, Short opponentScore, String minutes,
        Short pts, Short reb, Short ast, Short stl, Short blk, Short turnover,
        Short fgm, Short fga, Short fg3m, Short fg3a, Short ftm, Short fta,
        Double gameScore) {
}
