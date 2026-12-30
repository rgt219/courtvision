package com.courtvision.statsapi.seasoncheck;

import java.time.Instant;

/** The check's numbers as one CloudWatch embedded-metric-format line (like T8a's). */
final class SeasonCheckMetrics {

    private SeasonCheckMetrics() {
    }

    static String emf(SeasonCheckResult result, Instant at) {
        return "{\"_aws\":{\"Timestamp\":" + at.toEpochMilli()
                + ",\"CloudWatchMetrics\":[{\"Namespace\":\"CourtVision\""
                + ",\"Dimensions\":[[\"Job\"]]"
                + ",\"Metrics\":["
                + "{\"Name\":\"SeasonsChecked\",\"Unit\":\"Count\"},"
                + "{\"Name\":\"FailedSeasons\",\"Unit\":\"Count\"},"
                + "{\"Name\":\"CheckSeconds\",\"Unit\":\"Seconds\"}]}]},"
                + "\"Job\":\"ingest\""
                + ",\"SeasonsChecked\":" + result.seasonsChecked()
                + ",\"FailedSeasons\":" + result.failedSeasons().size()
                + ",\"CheckSeconds\":" + result.seconds() + "}";
    }
}
