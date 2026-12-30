package com.courtvision.statsapi.ingestion;

import com.courtvision.statsapi.ingestion.balldontlie.AdvancedStatDto;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;

public record TeamGameTotals(
        int teamExternalId, Integer pointsPaint, Integer pointsFastBreak,
        Integer pointsOffTurnovers, Integer pointsSecondChance) {

    public static List<TeamGameTotals> from(List<AdvancedStatDto> lines) {
        Map<Integer, List<AdvancedStatDto>> byTeam = new LinkedHashMap<>();
        for (AdvancedStatDto line : lines) {
            if (line.team() != null) {
                byTeam.computeIfAbsent(line.team().id(), id -> new ArrayList<>()).add(line);
            }
        }
        List<TeamGameTotals> totals = new ArrayList<>();
        byTeam.forEach((team, players) -> totals.add(new TeamGameTotals(team,
                sum(players, AdvancedStatDto::pointsPaint),
                sum(players, AdvancedStatDto::pointsFastBreak),
                sum(players, AdvancedStatDto::pointsOffTurnovers),
                sum(players, AdvancedStatDto::pointsSecondChance))));
        return totals;
    }

    private static Integer sum(List<AdvancedStatDto> players,
            Function<AdvancedStatDto, Double> stat) {
        List<Double> values = players.stream().map(stat).filter(v -> v != null).toList();
        if (values.isEmpty()) {
            return null;
        }
        return (int) Math.round(values.stream().mapToDouble(Double::doubleValue).sum());
    }
}
