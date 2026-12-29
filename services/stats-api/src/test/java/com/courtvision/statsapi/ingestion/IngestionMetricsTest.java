package com.courtvision.statsapi.ingestion;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import org.junit.jupiter.api.Test;

class IngestionMetricsTest {

    static final Instant AT = Instant.parse("2026-12-29T11:35:00Z");

    @Test
    void emf_isOneLineThatDeclaresFourMetrics_andHoldsTheirValues() {
        String line = IngestionMetrics.emf(new IngestionRun(14, 372, 96), AT);

        assertThat(line).isEqualTo("""
                {"_aws":{"Timestamp":1798544100000,"CloudWatchMetrics":[{\
                "Namespace":"CourtVision","Dimensions":[["Job"]],"Metrics":[\
                {"Name":"Runs","Unit":"Count"},\
                {"Name":"GamesSaved","Unit":"Count"},\
                {"Name":"LinesSaved","Unit":"Count"},\
                {"Name":"DurationSeconds","Unit":"Seconds"}]}]},\
                "Job":"ingest","Runs":1,"GamesSaved":14,"LinesSaved":372,\
                "DurationSeconds":96}""");
    }

    @Test
    void emf_aDayWithNoGames_stillCountsTheRun() {
        String line = IngestionMetrics.emf(new IngestionRun(0, 0, 4), AT);

        assertThat(line)
                .doesNotContain("\n")
                .contains("\"Runs\":1", "\"GamesSaved\":0", "\"LinesSaved\":0");
    }
}
