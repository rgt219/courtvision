package com.courtvision.statsapi.home;

import java.util.List;

public record Spotlight(
        String tag, long playerId, String name, String team, String position,
        List<SpotStat> stats, String note) {
}
