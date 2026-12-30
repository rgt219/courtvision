package com.courtvision.statsapi.gamedetail;

/** The home team's chance of winning at one moment, 0 to 1. */
public record WinPoint(
        int period, String clock, int elapsedSeconds, Integer homeScore,
        Integer visitorScore, double homeWinProbability) {
}
