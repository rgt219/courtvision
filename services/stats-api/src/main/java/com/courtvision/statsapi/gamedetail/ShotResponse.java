package com.courtvision.statsapi.gamedetail;

/** One shot, in feet: x across the court (the basket at 25), y out from the baseline. */
public record ShotResponse(
        Long playerId, String player, String team, int period, String clock,
        Integer elapsedSeconds, boolean made, int shotValue, String shotType,
        Double distanceFt, Double xFt, Double yFt, String zone) {
}
