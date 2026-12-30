package com.courtvision.statsapi.seasoncheck;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.Test;

class SeasonCheckMetricsTest {

    static final Instant AT = Instant.parse("2026-12-30T11:40:00Z");

    @Test
    void emf_declaresThreeMetrics_andCountsFailedSeasonsOnce() {
        SeasonCheckResult result = new SeasonCheckResult(48, List.of(
                new SeasonFailure(1980, "leaders table", "x"),
                new SeasonFailure(1980, "leaders STL", "x")), 95);

        assertThat(SeasonCheckMetrics.emf(result, AT)).isEqualTo("""
                {"_aws":{"Timestamp":1798630800000,"CloudWatchMetrics":[{\
                "Namespace":"CourtVision","Dimensions":[["Job"]],"Metrics":[\
                {"Name":"SeasonsChecked","Unit":"Count"},\
                {"Name":"FailedSeasons","Unit":"Count"},\
                {"Name":"CheckSeconds","Unit":"Seconds"}]}]},\
                "Job":"ingest","SeasonsChecked":48,"FailedSeasons":1,\
                "CheckSeconds":95}""");
    }

    @Test
    void emf_aCleanNight_reportsZero() {
        String line = SeasonCheckMetrics.emf(new SeasonCheckResult(48, List.of(), 90), AT);

        assertThat(line).doesNotContain("\n").contains("\"FailedSeasons\":0");
    }
}
