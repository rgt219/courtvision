package com.courtvision.statsapi.alerts;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.List;
import org.junit.jupiter.api.Test;

class ErrorEmailTest {

    List<ErrorTally> tallies = List.of(
            new ErrorTally("GET /api/v1/teams",
                    "NullPointerException (TeamService.java:40)", 2),
            new ErrorTally("GET /api/v1/leaders/table?season=1980",
                    "IllegalStateException", 9),
            new ErrorTally("GET /api/v1/teams", "IllegalStateException", 1));

    @Test
    void subject_countsErrorsAndDifferentAddresses() {
        assertThat(ErrorEmail.subject(tallies, 0))
                .isEqualTo("CourtVision: 12 errors on 2 addresses");
    }

    @Test
    void subject_oneOfEach_isSingular() {
        assertThat(ErrorEmail.subject(List.of(tallies.get(2)), 0))
                .isEqualTo("CourtVision: 1 error on 1 address");
    }

    @Test
    void subject_includesTheErrorsNotListed() {
        assertThat(ErrorEmail.subject(tallies, 5))
                .isEqualTo("CourtVision: 17 errors on 2 addresses");
    }

    @Test
    void body_listsTheMostFrequentFirst_withEachError() {
        String body = ErrorEmail.body(tallies, 0, Duration.ofMinutes(15));

        assertThat(body).startsWith(
                "The API answered 12 requests with a 500 in the last 15 minutes.\n\n"
                + "9 × GET /api/v1/leaders/table?season=1980\n"
                + "    IllegalStateException\n"
                + "2 × GET /api/v1/teams\n"
                + "    NullPointerException (TeamService.java:40)\n"
                + "1 × GET /api/v1/teams\n"
                + "    IllegalStateException\n");
        assertThat(body).contains(ErrorEmail.LOGS).doesNotContain("Plus");
    }

    @Test
    void body_mentionsTheErrorsNotListed() {
        String body = ErrorEmail.body(tallies, 3, Duration.ofMinutes(1));

        assertThat(body)
                .startsWith("The API answered 15 requests with a 500 in the last 1 minute.")
                .contains("\nPlus 3 errors on addresses not listed (the list is full).\n");
    }
}
