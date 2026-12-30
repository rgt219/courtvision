package com.courtvision.statsapi.ingestion.balldontlie;

import com.fasterxml.jackson.annotation.JsonProperty;

/** One shot from /nba/v1/shot_charts. Coordinates are in feet; the basket is at (25, 0). */
public record ShotDto(
        long id,
        @JsonProperty("player_id") int playerId,
        @JsonProperty("team_id") int teamId,
        int period,
        String clock,
        boolean made,
        @JsonProperty("shot_value") int shotValue,
        @JsonProperty("shot_type") String shotType,
        @JsonProperty("shot_distance") Double shotDistance,
        @JsonProperty("coordinate_x") Double x,
        @JsonProperty("coordinate_y") Double y,
        @JsonProperty("shot_zone_basic") String zoneBasic,
        @JsonProperty("shot_zone_area") String zoneArea,
        @JsonProperty("shot_zone_range") String zoneRange) {
}
