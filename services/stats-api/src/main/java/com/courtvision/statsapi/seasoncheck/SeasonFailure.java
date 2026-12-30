package com.courtvision.statsapi.seasoncheck;

/** One page that failed for one season, and how. */
public record SeasonFailure(int season, String page, String error) {
}
