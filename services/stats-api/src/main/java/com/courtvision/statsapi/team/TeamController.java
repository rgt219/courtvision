package com.courtvision.statsapi.team;

import com.courtvision.statsapi.game.GameResponse;
import com.courtvision.statsapi.player.PlayerResponse;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/teams")
public class TeamController {

    private final TeamService teamService;

    public TeamController(TeamService teamService) {
        this.teamService = teamService;
    }

    @GetMapping()
    public List<TeamResponse> list() {
        return teamService.findAll();
    }

    @GetMapping("/{id}")
    public TeamResponse get(@PathVariable Long id) {
        return teamService.findById(id);
    }

    @GetMapping("/{id}/roster")
    public List<PlayerResponse> roster(@PathVariable Long id) {
        return teamService.roster(id);
    }

    @GetMapping("/{id}/games")
    public List<GameResponse> schedule(
            @PathVariable Long id,
            @RequestParam(defaultValue = "2025") Short season) {
        return teamService.schedule(id, season);
    }

}
