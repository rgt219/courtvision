package com.courtvision.statsapi.seasoncheck;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class SeasonCheckEmailTest {

    SeasonCheckResult result = new SeasonCheckResult(48, List.of(
            new SeasonFailure(1980, "leaders table",
                    "NullPointerException (ImpactMath.java:120)"),
            new SeasonFailure(1980, "leaders STL",
                    "NullPointerException (StatsQueries.java:40)"),
            new SeasonFailure(1999, "team ratings", "ArithmeticException: / by zero")), 95);

    @Test
    void label_isTheSeasonsTwoYears() {
        assertThat(SeasonCheckEmail.label(1980)).isEqualTo("1980-81");
        assertThat(SeasonCheckEmail.label(1999)).isEqualTo("1999-00");
    }

    @Test
    void subject_countsSeasons_notPages() {
        assertThat(SeasonCheckEmail.subject(result))
                .isEqualTo("CourtVision: 2 seasons failed the nightly check");
        SeasonCheckResult one =
                new SeasonCheckResult(48, List.of(result.failures().get(2)), 9);
        assertThat(SeasonCheckEmail.subject(one))
                .isEqualTo("CourtVision: 1 season failed the nightly check");
    }

    @Test
    void body_listsEachSeasonsPages_andItsPlayersWithMissingStats() {
        Map<Integer, List<MissingStats>> missing = Map.of(
                1980, List.of(new MissingStats(1846, "Larry Bird", 12),
                        new MissingStats(77, "Bill Cartwright", 1)),
                1999, List.of());

        String body = SeasonCheckEmail.body(result, missing);

        assertThat(body).startsWith(
                "The nightly check loaded the leaders pages of 48 seasons"
                + " in 95 seconds. 2 seasons failed; visitors get a 500 on those pages.\n");
        assertThat(body).contains("""

                1980-81 (?season=1980)
                    leaders table: NullPointerException (ImpactMath.java:120)
                    leaders STL: NullPointerException (StatsQueries.java:40)
                    Box scores with a missing stat, the most first:
                      Larry Bird (id 1846): 12 games
                      Bill Cartwright (id 77): 1 game

                1999-00 (?season=1999)
                    team ratings: ArithmeticException: / by zero
                    No box scores with a missing stat that season.
                """);
    }
}
