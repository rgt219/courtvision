package com.courtvision.statsapi.stats;

import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import org.springframework.stereotype.Component;

@Component
public class LeaderViews {
    private final MeterRegistry registry;

    public LeaderViews(MeterRegistry registry) {
        this.registry = registry;
    }

    public void record(LeaderStat stat) {
        Counter.builder("courtvision.leaders.views")
                .description("Leaderboard requests, by stat")
                .tag("stat", stat.name())
                .register(registry) // returns the existing counter after the first call
                .increment();
    }
}
