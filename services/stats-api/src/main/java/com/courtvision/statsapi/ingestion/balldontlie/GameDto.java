package com.courtvision.statsapi.ingestion.balldontlie;

import com.fasterxml.jackson.annotation.JsonProperty;

public record GameDto(
        int id,
        String date,
        int season,
        String status,
        boolean postseason,
        @JsonProperty("home_team_score") Integer homeTeamScore,
        @JsonProperty("visitor_team_score") Integer visitorTeamScore,
        @JsonProperty("home_team") TeamDto homeTeam,
        @JsonProperty("visitor_team") TeamDto visitorTeam) {

}
