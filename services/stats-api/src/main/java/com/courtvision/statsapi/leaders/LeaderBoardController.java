package com.courtvision.statsapi.leaders;

import com.courtvision.statsapi.common.PageResponse;
import com.courtvision.statsapi.season.Seasons;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import org.springframework.data.domain.Sort;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Leaders", description = "The full leaderboard: every qualified player, sortable by any column")
@Validated
@RestController
@RequestMapping("/api/v1/leaders")
public class LeaderBoardController {
    private final LeaderBoardService leaderBoard;

    public LeaderBoardController(LeaderBoardService leaderBoard) {
        this.leaderBoard = leaderBoard;
    }

    @Operation(summary = "Leaderboard table", description = "Players with at least minGames regular-season games, sorted by any column (e.g. ?sort=REB&dir=DESC&position=C&page=0&size=25).")

    @GetMapping("/table")
    public PageResponse<LeaderBoardRow> table(
            @RequestParam(defaultValue = Seasons.CURRENT_TEXT) @Min(1946) @Max(2100) int season,
            @RequestParam(defaultValue = "PTS") LeaderColumn sort,
            @RequestParam(defaultValue = "DESC") Sort.Direction dir,
            @RequestParam(required = false) @Pattern(regexp = "[GFC]") String position,
            @RequestParam(defaultValue = "20") @Min(1) int minGames,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "25") @Min(1) @Max(100) int size) {
        return leaderBoard.table(season, minGames, sort, dir, position, page, size);
    }
}
