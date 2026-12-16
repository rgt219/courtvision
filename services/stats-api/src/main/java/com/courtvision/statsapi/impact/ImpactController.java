package com.courtvision.statsapi.impact;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Positive;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.courtvision.statsapi.leaders.SeasonQualifiers;
import com.courtvision.statsapi.player.Player;
import com.courtvision.statsapi.season.Seasons;

@Tag(name = "Impact", description = "PER, box plus/minus (BPM, OBPM, DBPM) and value over replacement (VORP)")
@RestController
@RequestMapping("/api/v1")
public class ImpactController {

    private final ImpactService impactService;
    private final SeasonQualifiers qualifiers;

    public ImpactController(ImpactService impactService, SeasonQualifiers qualifiers) {
        this.impactService = impactService;
        this.qualifiers = qualifiers;
    }

    @Operation(summary = "A player's impact stats", description = "Regular-season PER (league average 15), BPM, OBPM, DBPM and VORP. "
            + "BPM and VORP approximate Basketball Reference's BPM 2.0.")
    @GetMapping("/players/{id}/impact")
    public PlayerImpact playerImpact(
            @PathVariable @Positive Long id,
            @RequestParam(defaultValue = Seasons.CURRENT_TEXT) @Min(1946) @Max(2100) int season) {
        return impactService.player(id, season);
    }

    @Operation(summary = "Impact leaders",
            description = "Players ranked by PER, BPM, OBPM, DBPM or VORP, among those with at "
                    + "least minMinutes minutes. Without minMinutes, the minimum grows with the "
                    + "season (500 once teams have played about 29 games).")
    @GetMapping("/impact/leaders")
    public List<PlayerImpact> leaders(
            @RequestParam(defaultValue = "PER") ImpactMetric metric,
            @RequestParam(defaultValue = Seasons.CURRENT_TEXT) @Min(1946) @Max(2100) int season,
            @RequestParam(required = false) @Min(0) Integer minMinutes,
            @RequestParam(defaultValue = "10") @Min(1) @Max(50) int limit) {
        int minutes = minMinutes != null
                ? minMinutes
                : qualifiers.forSeason(season).minMinutes();
        return impactService.leaders(metric, season, minutes, limit);
    }
}
