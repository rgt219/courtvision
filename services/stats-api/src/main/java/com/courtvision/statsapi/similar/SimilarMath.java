package com.courtvision.statsapi.similar;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public final class SimilarMath {
    private static final SimilarStat[] STATS = SimilarStat.values();

    static final double TYPICAL_DISTANCE = Math.sqrt(2.0 * STATS.length);

    private SimilarMath() {
    }

    private record Spread(double[] means, double[] deviations) {
    }

    public static List<ScoredSeason> score(List<SeasonProfile> profiles) {
        Map<Integer, List<SeasonProfile>> bySeason = profiles.stream()
                .collect(Collectors.groupingBy(SeasonProfile::season));
        Map<Integer, Spread> spreads = new HashMap<>();
        bySeason.forEach((season, players) -> spreads.put(season, spread(players)));
        List<ScoredSeason> scored = new ArrayList<>(profiles.size());
        for (SeasonProfile profile : profiles) {
            Spread spread = spreads.get(profile.season());
            List<Double> zScores = new ArrayList<>(STATS.length);
            for (int i = 0; i < STATS.length; i++) {
                double deviation = spread.deviations()[i];
                zScores.add(deviation == 0
                        ? 0.0
                        : (STATS[i].of(profile) - spread.means()[i]) / deviation);
            }
            scored.add(new ScoredSeason(profile, List.copyOf(zScores)));
        }
        return scored;
    }

    private static Spread spread(List<SeasonProfile> players) {
        double[] means = new double[STATS.length];
        double[] deviations = new double[STATS.length];
        for (int i = 0; i < STATS.length; i++) {
            SimilarStat stat = STATS[i];
            double mean = players.stream().mapToDouble(stat::of).average().orElse(0);
            double variance = players.stream()
                    .mapToDouble(p -> Math.pow(stat.of(p) - mean, 2))
                    .average()
                    .orElse(0);
            means[i] = mean;
            deviations[i] = Math.sqrt(variance);
        }
        return new Spread(means, deviations);
    }

    public static double distance(ScoredSeason a, ScoredSeason b) {
        double sum = 0;
        for (int i = 0; i < a.zScores().size(); i++) {
            double gap = a.zScores().get(i) - b.zScores().get(i);
            sum += gap * gap;
        }
        return Math.sqrt(sum);
    }

    public static int similarity(double distance) {
        return (int) Math.round(100 * Math.max(0, 1 - distance / TYPICAL_DISTANCE));
    }

    public static List<SimilarSeason> nearest(
            ScoredSeason target, List<ScoredSeason> seasons, int limit) {
        long playerId = target.profile().playerId();
        Map<Long, SimilarSeason> closestPerPlayer = new HashMap<>();
        for (ScoredSeason other : seasons) {
            long otherId = other.profile().playerId();
            if (otherId == playerId) {
                continue;
            }
            SimilarSeason match = SimilarSeason.of(other, distance(target, other));
            closestPerPlayer.merge(otherId, match,
                    (kept, next) -> next.distance() < kept.distance() ? next : kept);
        }
        return closestPerPlayer.values().stream()
                .sorted(Comparator.comparingDouble(SimilarSeason::distance)
                        .thenComparingLong(match -> match.profile().playerId()))
                .limit(limit)
                .toList();
    }
}