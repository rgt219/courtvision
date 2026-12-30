package com.courtvision.statsapi.seasoncheck;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.courtvision.statsapi.alerts.AlertSender;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

class SeasonCheckReportTest {

    SeasonCheckQueries queries = mock(SeasonCheckQueries.class);
    List<String> subjects = new ArrayList<>();
    List<String> bodies = new ArrayList<>();
    AlertSender sender = (subject, body) -> {
        subjects.add(subject);
        bodies.add(body);
    };
    SeasonCheckReport report = new SeasonCheckReport(queries, sender);

    @Test
    void publish_aCleanNight_sendsNoEmail() {
        report.publish(new SeasonCheckResult(48, List.of(), 90));

        assertThat(subjects).isEmpty();
        verifyNoInteractions(queries);
    }

    @Test
    void publish_failingSeasons_emailsThemWithTheirPlayers() {
        when(queries.missingStats(1980, SeasonCheckReport.SUSPECTS))
                .thenReturn(List.of(new MissingStats(1846, "Larry Bird", 12)));

        report.publish(new SeasonCheckResult(48,
                List.of(new SeasonFailure(1980, "leaders table", "boom")), 90));

        assertThat(subjects)
                .containsExactly("CourtVision: 1 season failed the nightly check");
        assertThat(bodies.getFirst()).contains("Larry Bird (id 1846): 12 games");
    }

    @Test
    void publish_whenTheEmailFails_doesNotThrow() {
        SeasonCheckReport failing = new SeasonCheckReport(queries, (subject, body) -> {
            throw new IllegalStateException("SNS is down");
        });

        assertThatCode(() -> failing.publish(new SeasonCheckResult(48,
                List.of(new SeasonFailure(1980, "leaders table", "boom")), 90)))
                .doesNotThrowAnyException();
    }
}
