package com.courtvision.statsapi.ingestion.balldontlie;

import com.fasterxml.jackson.annotation.JsonProperty;

public record AdvancedStatDto(
                StatDto.IdRef team,
                @JsonProperty("points_paint") Double pointsPaint,
                @JsonProperty("points_fast_break") Double pointsFastBreak,
                @JsonProperty("points_off_turnovers") Double pointsOffTurnovers,
                @JsonProperty("points_second_chance") Double pointsSecondChance) {
}
