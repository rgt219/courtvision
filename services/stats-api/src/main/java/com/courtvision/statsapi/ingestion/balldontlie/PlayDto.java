package com.courtvision.statsapi.ingestion.balldontlie;

import com.fasterxml.jackson.annotation.JsonProperty;

/** One play from /nba/v1/plays. Scores are after the play; team is null for some plays. */
public record PlayDto(
        int order,
        String type,
        String text,
        @JsonProperty("home_score") Integer homeScore,
        @JsonProperty("away_score") Integer awayScore,
        int period,
        String clock,
        @JsonProperty("scoring_play") boolean scoringPlay,
        @JsonProperty("shooting_play") boolean shootingPlay,
        @JsonProperty("score_value") Integer scoreValue,
        StatDto.IdRef team) {
}
