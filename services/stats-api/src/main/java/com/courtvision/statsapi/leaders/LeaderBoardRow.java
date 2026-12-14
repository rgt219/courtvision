package com.courtvision.statsapi.leaders;

import com.courtvision.statsapi.impact.PlayerImpact;
import com.courtvision.statsapi.stats.SeasonLine;

/**
 * One row of the full leaderboard: box-score averages plus impact stats, and a
 * rank.
 */
public record LeaderBoardRow(
        int rank, long playerId, String playerName, String position, String team, long gamesPlayed,
        Double minutesPerGame, Double pointsPerGame, Double reboundsPerGame, Double assistsPerGame,
        Double stealsPerGame, Double blocksPerGame,
        Double fieldGoalPct, Double threePointPct, Double freeThrowPct, Double trueShootingPct,
        Double per, Double bpm, Double vorp) {

    static LeaderBoardRow of(SeasonLine s, PlayerImpact impact) {
        return new LeaderBoardRow(0, s.playerId(), s.playerName(), s.position(), s.team(),
                s.gamesPlayed(),
                s.minutesPerGame(), s.pointsPerGame(), s.reboundsPerGame(), s.assistsPerGame(),
                s.stealsPerGame(), s.blocksPerGame(),
                s.fieldGoalPct(), s.threePointPct(), s.freeThrowPct(), s.trueShootingPct(),
                impact == null ? null : round1(impact.per()),
                impact == null ? null : round1(impact.bpm()),
                impact == null ? null : round1(impact.vorp()));
    }

    LeaderBoardRow withRank(int newRank) {
        return new LeaderBoardRow(newRank, playerId, playerName, position, team, gamesPlayed,
                minutesPerGame, pointsPerGame, reboundsPerGame, assistsPerGame, stealsPerGame,
                blocksPerGame,
                fieldGoalPct, threePointPct, freeThrowPct, trueShootingPct, per, bpm, vorp);
    }

    private static Double round1(double value) {
        return Math.round(value * 10) / 10.0;
    }
}