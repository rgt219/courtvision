package com.courtvision.statsapi.gamedetail;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Positive;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Game details", description = "Play-by-play, shots, win probability and flow")
@RestController
@RequestMapping("/api/v1/games/{id}")
public class GameDetailController {

    private final GameDetailService details;

    public GameDetailController(GameDetailService details) {
        this.details = details;
    }

    @Operation(summary = "Every play, in order", description = "From 2025-26 on; an empty "
            + "list for older games and games that haven't finished.")
    @GetMapping("/plays")
    public List<PlayResponse> plays(@PathVariable @Positive Long id) {
        return details.plays(id);
    }

    @Operation(summary = "Every shot, with where on the court it was taken")
    @GetMapping("/shots")
    public List<ShotResponse> shots(@PathVariable @Positive Long id) {
        return details.shots(id);
    }

    @Operation(summary = "The home team's chance of winning through the game")
    @GetMapping("/win-probability")
    public List<WinPoint> winProbability(@PathVariable @Positive Long id) {
        return details.winProbability(id);
    }

    @Operation(summary = "Biggest leads, longest runs, lead changes and ties",
            description = "From the score after every play; all 0 without plays.")
    @GetMapping("/flow")
    public GameFlow flow(@PathVariable @Positive Long id) {
        return details.flow(id);
    }

    @Operation(summary = "Each team's paint, fast-break, off-turnover, 2nd-chance points",
            description = "From 2025-26 on; an empty list for older games.")
    @GetMapping("/team-stats")
    public List<TeamGameStats> teamStats(@PathVariable @Positive Long id) {
        return details.teamStats(id);
    }
}
