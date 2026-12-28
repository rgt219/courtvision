package com.courtvision.statsapi.similar;

import com.courtvision.statsapi.season.Seasons;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Positive;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Similar players", description = "Era-adjusted similar seasons, 1979-80 on")
@RestController
@RequestMapping("/api/v1")
public class SimilarController {

    private final SimilarService similarService;

    public SimilarController(SimilarService similarService) {
        this.similarService = similarService;
    }

    @Operation(summary = "The five seasons most like his", description = "Each stat (minutes, points, rebounds, assists, steals, blocks, "
            + "three-point attempts and TS%) is a z-score within its own season, "
            + "so eras compare fairly. A season needs 10 games and 12 minutes a "
            + "game; below that, or before 1979-80, player is null and matches "
            + "is empty.")
    @GetMapping("/players/{id}/similar")
    public Similarity similar(
            @PathVariable @Positive Long id,
            @RequestParam(defaultValue = Seasons.CURRENT_TEXT) @Min(1946) @Max(2100) int season) {
        return similarService.similar(id, season);
    }

}
