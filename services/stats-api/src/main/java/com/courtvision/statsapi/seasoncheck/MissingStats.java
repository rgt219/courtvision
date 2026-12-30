package com.courtvision.statsapi.seasoncheck;

/** A player with box scores that lack a stat, and in how many of his games. */
public record MissingStats(long playerId, String player, int games) {
}
