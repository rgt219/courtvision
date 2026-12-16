package com.courtvision.statsapi.season;

import io.swagger.v3.oas.annotations.Operation;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/season")
public class SeasonController {

    /** 2026 and "2026-27". */
    public record SeasonResponse(int season, String label) {
    }

    private final CurrentSeason currentSeason;

    public SeasonController(CurrentSeason currentSeason) {
        this.currentSeason = currentSeason;
    }

    @Operation(summary = "The season the site shows",
            description = "The season of the most recent game on or before today.")
    @GetMapping
    public SeasonResponse current() {
        int season = currentSeason.get();
        String label = season + "-" + String.format("%02d", (season + 1) % 100);
        return new SeasonResponse(season, label);
    }
}
