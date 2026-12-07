package com.courtvision.statsapi.stats;

public record PlayerAdvanced(
        long gamesPlayed,
        Double usagePct, Double assistPct,
        Double offReboundPct, Double defReboundPct, Double totalReboundPct,
        Double stealPct, Double blockPct, Double turnoverPct,
        Double efficiencyPerGame, Double assistToTurnover) {

}
