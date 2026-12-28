package com.courtvision.statsapi.player;

public record PlayerMatch(
        long id, String firstName, String lastName, String position, String jerseyNumber,
        Long teamId, String team,
        Integer firstSeason, Integer lastSeason, long gamesPlayed) {
}
