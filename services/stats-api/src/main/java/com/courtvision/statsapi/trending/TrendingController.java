package com.courtvision.statsapi.trending;

import com.courtvision.statsapi.season.Seasons;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Trending", description = "Who's heating up and cooling off")
@RestController
@RequestMapping("/api/v1")
public class TrendingController {

    private final TrendingService trendingService;

    public TrendingController(TrendingService trendingService) {
        this.trendingService = trendingService;
    }

    @Operation(summary = "The week's biggest risers and fallers",
            description = "Game Score per game over the 7 days up to the season's last "
                    + "game day, against the rest of the season; 2+ games that week and "
                    + "10+ in all. Biggest jump first.")
    @GetMapping("/players/trending")
    public Trending trending(
            @RequestParam(defaultValue = Seasons.CURRENT_TEXT)
            @Min(1946) @Max(2100) int season) {
        return trendingService.trending(season);
    }
}
