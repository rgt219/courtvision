package com.courtvision.statsapi.ingestion;

/** A game by our id and by balldontlie's, which the details endpoints ask for. */
public record GameRef(long id, int externalId) {
}
