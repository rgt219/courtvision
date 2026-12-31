package com.courtvision.statsapi.stats;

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
import com.courtvision.statsapi.season.Seasons;

@Tag(name = "Stats", description = "Season averages, advanced stats, game logs and leaders")
@RestController
@RequestMapping("/api/v1")
public class StatsController {

    private final StatsService statsService;
    private final LeaderViews leaderViews;
    private final SeasonQualifiers qualifiers;

    public StatsController(StatsService statsService, LeaderViews leaderViews,
            SeasonQualifiers qualifiers) {
        this.statsService = statsService;
        this.leaderViews = leaderViews;
        this.qualifiers = qualifiers;
    }

    @Operation(summary = "A player's regular-season averages", description = "Per-game stats plus FG%, 3P%, FT%, TS%, eFG% and points per 36, from ingested box scores. "
            + "Before 1979-80 some games lack a stat: each average is over the games that recorded it, "
            + "and the ...Games fields count them (0: not recorded that season).")
    @GetMapping("/players/{id}/season-averages")
    public SeasonAverages seasonAverages(
            @PathVariable @Positive Long id,
            @RequestParam(defaultValue = Seasons.CURRENT_TEXT) @Min(1946) @Max(2100) int season) {
        return statsService.seasonAverages(id, season);
    }

    @Operation(summary = "A player's game log", description = "Every regular-season game played, with Game Score and rolling 5-game scoring average.")
    @GetMapping("/players/{id}/game-log")
    public List<GameLogLine> gameLog(
            @PathVariable @Positive Long id,
            @RequestParam(defaultValue = Seasons.CURRENT_TEXT) @Min(1946) @Max(2100) int season) {
        return statsService.gameLog(id, season);
    }

    @Operation(summary = "A player against one team", description = "Regular-season career averages and W-L against the team, a line per "
            + "season (newest first) and every game, newest first. Games he played "
            + "for that team don't count. Never played them: 0 games, not a 404.")
    @GetMapping("/players/{id}/vs/{teamId}")
    public HeadToHead vsTeam(@PathVariable @Positive Long id,
            @PathVariable @Positive Long teamId) {
        return statsService.vsTeam(id, teamId);
    }

    @Operation(summary = "A player's regular-season career", description = "Career totals and averages, then a line per season, newest first. "
            + "A traded player's season lists every team he played for (BKN/HOU).")
    @GetMapping("/players/{id}/career")
    public Career career(@PathVariable @Positive Long id) {
        return statsService.career(id);
    }

    @Operation(summary = "League leaders for a stat", description = "Ranked by per-game average (or TS% for TS), among players with at least "
            + "minGames games. Without minGames, the minimum grows with the season "
            + "(20 once teams have played about 29 games).")
    @GetMapping("/leaders")
    public List<LeaderRow> leaders(
            @RequestParam(defaultValue = "PTS") LeaderStat stat,
            @RequestParam(defaultValue = Seasons.CURRENT_TEXT) @Min(1946) @Max(2100) int season,
            @RequestParam(required = false) @Min(1) Integer minGames,
            @RequestParam(defaultValue = "10") @Min(1) @Max(50) int limit) {
        leaderViews.record(stat);
        int games = minGames != null ? minGames : qualifiers.forSeason(season).minGames();
        return statsService.leaders(stat, season, games, limit);
    }

    @Operation(summary = "A player's advanced stats for a season", description = "Usage rate, AST%, rebound percentages, STL%, BLK%, TOV% and EFF per game, "
            + " measured against his team and opponents in the games he played.")
    @GetMapping("/players/{id}/advanced")
    public PlayerAdvanced advanced(
            @PathVariable @Positive Long id,
            @RequestParam(defaultValue = Seasons.CURRENT_TEXT) @Min(1946) @Max(2100) int season) {
        return statsService.playerAdvanced(id, season);
    }

    @Operation(summary = "Team ratings for a season", description = "Record, pace, offensive, defensive and net rating per 100 possessions, ranked by net rating.")
    @GetMapping("/teams/ratings")
    public List<TeamRating> teamRatings(
            @RequestParam(defaultValue = Seasons.CURRENT_TEXT) @Min(1946) @Max(2100) int season) {
        return statsService.teamRatings(season);
    }

    @Operation(summary = "Team rankings for a season", description = "Every team's "
            + "record, ratings, pace, points and opponents' points, 3P%, assists, rebounds "
            + "and turnovers per game.")
    @GetMapping("/teams/rankings")
    public List<TeamRanking> teamRankings(
            @RequestParam(defaultValue = Seasons.CURRENT_TEXT)
            @Min(1946) @Max(2100) int season) {
        return statsService.teamRankings(season);
    }

    @Operation(summary = "A team's player averages for a season", description = "Regular-season averages for every player who logged minutes for this team, best scorer first.")
    @GetMapping("/teams/{id}/player-stats")
    public List<TeamPlayerStats> teamPlayerStats(
            @PathVariable @Positive Long id,
            @RequestParam(defaultValue = Seasons.CURRENT_TEXT) @Min(1946) @Max(2100) int season) {
        return statsService.teamPlayerStats(id, season);
    }

    @Operation(summary = "A player's splits for a season", description = "Regular-season averages split six ways: home/away, wins/losses, "
            + "by month, by days of rest (since his previous game), by the "
            + "opponent's conference and by opponent.")
    @GetMapping("/players/{id}/splits")
    public List<SplitLine> splits(
            @PathVariable @Positive Long id,
            @RequestParam(defaultValue = Seasons.CURRENT_TEXT) @Min(1946) @Max(2100) int season) {
        return statsService.splits(id, season);
    }

}
