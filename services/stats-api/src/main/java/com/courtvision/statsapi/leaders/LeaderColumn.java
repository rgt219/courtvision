package com.courtvision.statsapi.leaders;

import java.util.function.Function;

public enum LeaderColumn {
    GP(row -> (double) row.gamesPlayed()),
    MIN(LeaderBoardRow::minutesPerGame),
    PTS(LeaderBoardRow::pointsPerGame),
    REB(LeaderBoardRow::reboundsPerGame),
    AST(LeaderBoardRow::assistsPerGame),
    STL(LeaderBoardRow::stealsPerGame),
    BLK(LeaderBoardRow::blocksPerGame),
    FG(LeaderBoardRow::fieldGoalPct),
    FG3(LeaderBoardRow::threePointPct),
    FT(LeaderBoardRow::freeThrowPct),
    TS(LeaderBoardRow::trueShootingPct),
    PER(LeaderBoardRow::per),
    BPM(LeaderBoardRow::bpm),
    VORP(LeaderBoardRow::vorp);

    private final Function<LeaderBoardRow, Double> value;

    LeaderColumn(Function<LeaderBoardRow, Double> value) {
        this.value = value;
    }

    public Double of(LeaderBoardRow row) {
        return value.apply(row);
    }
}
