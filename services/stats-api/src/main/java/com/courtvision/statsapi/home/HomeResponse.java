package com.courtvision.statsapi.home;

import java.time.LocalDate;
import java.util.List;

public record HomeResponse(
        LocalDate today,
        GameNight previous, GameNight current, GameNight next,
        List<Spotlight> spotlights, List<String> facts) {
}
