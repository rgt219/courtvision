package com.courtvision.statsapi.home;

import com.courtvision.statsapi.season.CurrentSeason;
import com.courtvision.statsapi.season.Seasons;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.time.LocalDate;
import java.time.ZoneId;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/home")
@Validated
public class HomeController {
    /** NBA game dates are Eastern dates, wherever the server runs. */
    private static final ZoneId EASTERN = ZoneId.of("America/New_York");
    private final HomeService homeService;
    private final CurrentSeason currentSeason;

    public HomeController(HomeService homeService, CurrentSeason currentSeason) {
        this.homeService = homeService;
        this.currentSeason = currentSeason;
    }

    @Operation(summary = "The home page in one call", description = "Last, current and next game nights with team records, "
            + "three spotlight players and a few season facts.")
    @GetMapping
    public HomeResponse home(
            @RequestParam(required = false) @Min(1946) @Max(2100) Integer season) {
        return homeService.home(currentSeason.or(season), LocalDate.now(EASTERN));
    }
}
