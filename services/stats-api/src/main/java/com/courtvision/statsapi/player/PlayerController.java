package com.courtvision.statsapi.player;

import com.courtvision.statsapi.common.PageResponse;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.Set;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@Tag(name = "Players", description = "Player search and profiles")
@RestController
@RequestMapping("/api/v1/players")
public class PlayerController {

    /** What ?sort= accepts. Anything else is the caller's mistake (400), not a crash (500). */
    private static final Set<String> SORTABLE = Set.of(
            "id", "externalId", "firstName", "lastName", "position", "height", "weightLbs",
            "jerseyNumber", "college", "country", "draftYear", "draftRound", "draftNumber",
            "team.abbreviation");

    private final PlayerService playerService;

    public PlayerController(PlayerService playerService) {
        this.playerService = playerService;
    }

    @Operation(summary = "Find players by name, in every season", description = "For the search box: retired players included, the most recent "
            + "first, each with the first and last regular season he played.")
    @GetMapping("/find")
    public List<PlayerMatch> find(
            @RequestParam @Size(min = 2, max = 50) String q,
            @RequestParam(defaultValue = "8") @Min(1) @Max(20) int limit) {
        return playerService.find(q, limit);
    }

    @Operation(summary = "Search players by name (paged)", description = "With season, only players who played at least one game that season (e.g. ?search=jok&season=2025). "
            + "Without season, every ingested player, including retired ones.")
    @GetMapping()
    public PageResponse<PlayerResponse> search(
            @RequestParam(required = false) @Size(max = 50) String search,
            @RequestParam(required = false) @Min(1946) @Max(2100) Short season,
            @ParameterObject @PageableDefault(size = 20, sort = "lastName") Pageable pageable) {
        checkSort(pageable.getSort());
        return playerService.search(search, season, pageable);
    }

    private static void checkSort(Sort sort) {
        for (Sort.Order order : sort) {
            if (!SORTABLE.contains(order.getProperty())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "sort: can't sort by '" + order.getProperty() + "'");
            }
        }
    }

    @Operation(summary = "Get one player by their CourtVision id")
    @ApiResponse(responseCode = "200", description = "Player found")
    @ApiResponse(responseCode = "400", description = "Invalid id (must be greater than 0)", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ProblemDetail.class)))
    @ApiResponse(responseCode = "404", description = "Player not found", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ProblemDetail.class)))
    @GetMapping("/{id}")
    public PlayerResponse get(@PathVariable @Positive Long id) {
        return playerService.findById(id);
    }
}
