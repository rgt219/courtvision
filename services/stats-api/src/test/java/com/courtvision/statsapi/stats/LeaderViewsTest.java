package com.courtvision.statsapi.stats;

import static org.assertj.core.api.Assertions.assertThat;
import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import org.junit.jupiter.api.Test;

class LeaderViewsTest {
    @Test
    void record_countsEachStatSeparately() {
        SimpleMeterRegistry registry = new SimpleMeterRegistry();
        LeaderViews views = new LeaderViews(registry);
        views.record(LeaderStat.PTS);
        views.record(LeaderStat.PTS);
        views.record(LeaderStat.BLK);
        assertThat(registry.get("courtvision.leaders.views").tag("stat", "PTS").counter().count())
                .isEqualTo(2);
        assertThat(registry.get("courtvision.leaders.views").tag("stat", "BLK").counter().count())
                .isEqualTo(1);
    }
}
