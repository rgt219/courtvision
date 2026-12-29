package com.courtvision.statsapi.alerts;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class ErrorSummaryTest {

    @Test
    void of_namesTheTypeTheMessageAndTheLineInOurCode() {
        IllegalStateException error = new IllegalStateException("season totals are NULL");
        error.setStackTrace(new StackTraceElement[] {
            new StackTraceElement("org.hibernate.Query", "list", "Query.java", 10),
            new StackTraceElement("com.courtvision.statsapi.impact.ImpactQueries",
                    "totals", "ImpactQueries.java", 88),
        });

        assertThat(ErrorSummary.of(error)).isEqualTo(
                "IllegalStateException: season totals are NULL (ImpactQueries.java:88)");
    }

    @Test
    void of_skipsTheProxiesSpringGenerates() {
        IllegalStateException error = new IllegalStateException("database down");
        error.setStackTrace(new StackTraceElement[] {
            new StackTraceElement(
                    "com.courtvision.statsapi.player.PlayerService$$SpringCGLIB$$0",
                    "search", "<generated>", -1),
            new StackTraceElement("com.courtvision.statsapi.player.PlayerController",
                    "search", "PlayerController.java", 63),
        });

        assertThat(ErrorSummary.of(error)).isEqualTo(
                "IllegalStateException: database down (PlayerController.java:63)");
    }

    @Test
    void of_withoutAMessage_isJustTheType() {
        NullPointerException error = new NullPointerException();
        error.setStackTrace(new StackTraceElement[0]);

        assertThat(ErrorSummary.of(error)).isEqualTo("NullPointerException");
    }

    @Test
    void of_aLongMessageOnManyLines_becomesOneShortLine() {
        RuntimeException error =
                new RuntimeException("first\n   second " + "x".repeat(300));
        error.setStackTrace(new StackTraceElement[0]);

        String summary = ErrorSummary.of(error);

        assertThat(summary).startsWith("RuntimeException: first second xxx")
                .doesNotContain("\n")
                .hasSize("RuntimeException: ".length() + ErrorSummary.MAX_MESSAGE);
    }
}
