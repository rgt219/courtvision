package com.courtvision.statsapi.seasoncheck;

import com.courtvision.statsapi.alerts.AlertSender;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/** Reports a check: always a metric line for CloudWatch, and an email when seasons fail. */
@Component
public class SeasonCheckReport {

    /** Players listed per failing season in the email. */
    static final int SUSPECTS = 10;

    private static final Logger log = LoggerFactory.getLogger(SeasonCheckReport.class);

    private final SeasonCheckQueries queries;
    private final AlertSender sender;

    public SeasonCheckReport(SeasonCheckQueries queries, AlertSender sender) {
        this.queries = queries;
        this.sender = sender;
    }

    public void publish(SeasonCheckResult result) {
        System.out.println(SeasonCheckMetrics.emf(result, Instant.now()));
        log.info("Season check: {} seasons in {} s, {} failed {}", result.seasonsChecked(),
                result.seconds(), result.failedSeasons().size(), result.failedSeasons());
        if (result.failures().isEmpty()) {
            return;
        }
        try {
            Map<Integer, List<MissingStats>> missing = new LinkedHashMap<>();
            for (int season : result.failedSeasons()) {
                missing.put(season, queries.missingStats(season, SUSPECTS));
            }
            sender.send(SeasonCheckEmail.subject(result),
                    SeasonCheckEmail.body(result, missing));
        } catch (RuntimeException e) {
            // The metric line above still raises the alarm, so never fail the job over it
            log.warn("Couldn't send the season check email", e);
        }
    }
}
