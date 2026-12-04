package com.courtvision.statsapi.game;

import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.courtvision.statsapi.stats.BoxScoreLineResponse;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Positive;
import tools.jackson.databind.cfg.DateTimeFeature;

@Tag(name = "Games", description = "Games by date and box-score basics")
@RestController
@RequestMapping("/api/v1/games")
public class GameController {

    private final GameService gameService;

    public GameController(GameService gameService) {
        this.gameService = gameService;
    }

    @Operation(summary = "List all games on a date")
    @GetMapping
    public List<GameResponse> byDate(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return gameService.findByDate(date);
    }

    @Operation(summary = "Fetch game by CourtVision id")
    @GetMapping("{id}")
    public GameResponse get(@PathVariable @Positive Long id) {
        return gameService.findById(id);
    }

    @Operation(summary = "Box score for one game", description = "Every player's line, grouped by team, top scorer first. "
            + "404 if the game doesn't exist; an empty list if its box score hasn't been ingested.")
    @GetMapping("/{id}/boxscore")
    public List<BoxScoreLineResponse> boxScorr(@PathVariable @Positive Long id) {
        return gameService.boxScore(id);
    }

}
