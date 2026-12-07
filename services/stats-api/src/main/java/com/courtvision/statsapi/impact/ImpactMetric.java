package com.courtvision.statsapi.impact;

import java.util.function.ToDoubleFunction;

public enum ImpactMetric {
    PER(PlayerImpact::per),
    BPM(PlayerImpact::bpm),
    OBPM(PlayerImpact::obpm),
    DBPM(PlayerImpact::dbpm),
    VORP(PlayerImpact::vorp);

    private final ToDoubleFunction<PlayerImpact> value;

    ImpactMetric(ToDoubleFunction<PlayerImpact> value) {
        this.value = value;
    }

    public double of(PlayerImpact impact) {
        return value.applyAsDouble(impact);
    }
}
