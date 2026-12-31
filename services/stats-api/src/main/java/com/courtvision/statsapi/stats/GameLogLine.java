package com.courtvision.statsapi.stats;

import java.time.LocalDate;

public record GameLogLine(
        long gameNumber, LocalDate gameDate, String opponent, long opponentId,
        boolean home, String minutes,
        Short pts, Short reb, Short ast, Short stl, Short blk, Short turnover,
        Short fgm, Short fga, Double gameScore, Double ptsLast5,
        long gameId, Short teamScore, Short opponentScore,
        Short fg3m, Short fg3a, Short ftm, Short fta) {

}
