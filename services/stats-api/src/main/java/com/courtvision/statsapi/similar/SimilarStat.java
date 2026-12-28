package com.courtvision.statsapi.similar;

import java.util.Arrays;
import java.util.List;
import java.util.function.ToDoubleFunction;

public enum SimilarStat {
    MINUTES("Minutes", SeasonProfile::minutes),
    POINTS("Points", SeasonProfile::points),
    REBOUNDS("Rebounds", SeasonProfile::rebounds),
    ASSISTS("Assists", SeasonProfile::assists),
    STEALS("Steals", SeasonProfile::steals),
    BLOCKS("Blocks", SeasonProfile::blocks),
    THREES("3PA", SeasonProfile::threesAttempted),
    TRUE_SHOOTING("TS%", SeasonProfile::trueShootingPct);

    private final String label;
    private final ToDoubleFunction<SeasonProfile> value;

    SimilarStat(String label, ToDoubleFunction<SeasonProfile> value) {
        this.label = label;
        this.value = value;
    }

    public String label() {
        return label;
    }

    public double of(SeasonProfile profile) {
        return value.applyAsDouble(profile);
    }

    public static List<String> labels() {
        return Arrays.stream(values()).map(SimilarStat::label).toList();
    }
}