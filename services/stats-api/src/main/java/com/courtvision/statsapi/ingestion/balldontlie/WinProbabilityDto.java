package com.courtvision.statsapi.ingestion.balldontlie;

import com.fasterxml.jackson.annotation.JsonProperty;

/** One point from /nba/v1/win_probabilities. play is null for a few points, listed last. */
public record WinProbabilityDto(
        PlayRef play,
        @JsonProperty("home_win_probability") double homeWinProbability,
        @JsonProperty("tie_probability") Double tieProbability) {

    public record PlayRef(
            int period,
            String clock,
            @JsonProperty("home_score") Integer homeScore,
            @JsonProperty("visitor_score") Integer visitorScore) {
    }
}
