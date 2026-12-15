package com.courtvision.statsapi.team;

import com.courtvision.statsapi.game.GameResponse;
import com.courtvision.statsapi.player.PlayerResponse;
import com.courtvision.statsapi.season.Seasons;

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

@Tag(name = "Teams", description = "Teams, rosters, and schedules")
@RestController
@RequestMapping("/api/v1/teams")
public class TeamController {

    private final TeamService teamService;

    public TeamController(TeamService teamService) {
        this.teamService = teamService;
    }

    @Operation(summary = "List every team, sorted by name")
    @GetMapping()
    public List<TeamResponse> list() {
        return teamService.findAll();
    }

    @Operation(summary = "Get one team by its CourtVision id")
    @GetMapping("/{id}")
    public TeamResponse get(@PathVariable @Positive Long id) {
        return teamService.findById(id);
    }

    @Operation(summary = "List a team's players for a season", description = "Everyone who played at least one game for this team that season, from the box scores, "
            + "sorted by last name. Season defaults to 2025. Returns 404 if the team doesn't exist.")
    @GetMapping("/{id}/roster")
    public List<PlayerResponse> roster(
            @PathVariable @Positive Long id,
            @RequestParam(defaultValue = Seasons.CURRENT_TEXT) @Min(1946) @Max(2100) Short season) {
        return teamService.roster(id, season);
    }

    @Operation(summary = "List a team's games for a season", description = "All ingested games where the team was home or away, oldest first. "
            + "Season defaults to 2025. Returns 404 if the team doesn't exist.")
    @GetMapping("/{id}/games")
    public List<GameResponse> schedule(
            @PathVariable @Positive Long id,
            @RequestParam(defaultValue = Seasons.CURRENT_TEXT) @Min(1946) @Max(2100) Short season) {
        return teamService.schedule(id, season);
    }

}
