package com.courtvision.statsapi.leaders;

import com.courtvision.statsapi.common.PageResponse;
import com.courtvision.statsapi.impact.ImpactSeasons;
import com.courtvision.statsapi.impact.PlayerImpact;
import com.courtvision.statsapi.stats.StatsQueries;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

@Service
public class LeaderBoardService {

    private final StatsQueries queries;
    private final ImpactSeasons impact;

    public LeaderBoardService(StatsQueries queries, ImpactSeasons impact) {
        this.queries = queries;
        this.impact = impact;
    }

    public PageResponse<LeaderBoardRow> table(int season, int minGames, LeaderColumn sort,
            Sort.Direction dir,
            String position, int page, int size) {
        Map<Long, PlayerImpact> impactById = impact.forSeason(season).stream()
                .collect(Collectors.toMap(PlayerImpact::playerId, Function.identity()));
        List<LeaderBoardRow> sorted = queries.seasonLines(season, minGames).stream()
                .filter(line -> playsPosition(line.position(), position))
                .map(line -> LeaderBoardRow.of(line, impactById.get(line.playerId())))
                .sorted(order(sort, dir))
                .toList();
        List<LeaderBoardRow> ranked = rank(sorted, sort);
        int from = Math.min(page * size, ranked.size());
        int to = Math.min(from + size, ranked.size());
        int totalPages = (ranked.size() + size - 1) / size;
        return new PageResponse<>(ranked.subList(from, to), page, size, ranked.size(),
                totalPages);
    }

    static Comparator<LeaderBoardRow> order(LeaderColumn column, Sort.Direction dir) {
        Comparator<Double> values = dir.isAscending() ? Comparator.naturalOrder() : Comparator.reverseOrder();
        return Comparator.comparing(column::of, Comparator.nullsLast(values))
                .thenComparing(LeaderBoardRow::playerName);
    }

    static List<LeaderBoardRow> rank(List<LeaderBoardRow> sorted, LeaderColumn column) {
        List<LeaderBoardRow> ranked = new ArrayList<>(sorted.size());
        for (int i = 0; i < sorted.size(); i++) {
            LeaderBoardRow row = sorted.get(i);
            boolean tied = i > 0 && Objects.equals(column.of(row), column.of(sorted.get(i -
                    1)));
            ranked.add(row.withRank(tied ? ranked.get(i - 1).rank() : i + 1));
        }
        return ranked;
    }

    static boolean playsPosition(String playerPosition, String wanted) {
        if (wanted == null || wanted.isBlank()) {
            return true;
        }
        return playerPosition != null &&
                playerPosition.toUpperCase().contains(wanted.toUpperCase());
    }
}
