package com.courtvision.statsapi.game;

import java.time.LocalDate;

/**
 * The scoreboard's default day. {@code date} is null when no game has finished
 * yet.
 */
public record GameDay(LocalDate date) {
}
