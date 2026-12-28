package com.courtvision.statsapi.stats;

import java.util.List;

public record Career(long playerId, CareerLine totals, List<CareerLine> seasons, List<SeasonTeam> teams) {
}
