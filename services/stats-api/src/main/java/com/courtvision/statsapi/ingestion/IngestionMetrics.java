package com.courtvision.statsapi.ingestion;

import java.time.Instant;

final class IngestionMetrics {
    static final String NAMESPACE = "CourtVision";

    private IngestionMetrics() {
    }

    static String emf(IngestionRun run, Instant at) {
        return "{\"_aws\":{\"Timestamp\":" + at.toEpochMilli()
                + ",\"CloudWatchMetrics\":[{\"Namespace\":\"" + NAMESPACE + "\""
                + ",\"Dimensions\":[[\"Job\"]]"
                + ",\"Metrics\":["
                + "{\"Name\":\"Runs\",\"Unit\":\"Count\"},"
                + "{\"Name\":\"GamesSaved\",\"Unit\":\"Count\"},"
                + "{\"Name\":\"LinesSaved\",\"Unit\":\"Count\"},"
                + "{\"Name\":\"DurationSeconds\",\"Unit\":\"Seconds\"}]}]},"
                + "\"Job\":\"ingest\",\"Runs\":1"
                + ",\"GamesSaved\":" + run.gamesSaved()
                + ",\"LinesSaved\":" + run.linesSaved()
                + ",\"DurationSeconds\":" + run.seconds() + "}";
    }

    static void publish(IngestionRun run) {
        System.out.println(emf(run, Instant.now()));
    }
}
