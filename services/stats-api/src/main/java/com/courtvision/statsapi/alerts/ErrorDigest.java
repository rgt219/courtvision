package com.courtvision.statsapi.alerts;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class ErrorDigest {

    static final int MAX_KINDS = 50;

    private static final Logger log = LoggerFactory.getLogger(ErrorDigest.class);

    private record Kind(String address, String error) {
    }

    private final Map<Kind, Integer> counts = new ConcurrentHashMap<>();
    private final AtomicInteger otherErrors = new AtomicInteger();
    private final AlertSender sender;
    private final Duration every;

    ErrorDigest(AlertSender sender,
            @Value("${courtvision.alerts.every:PT15M}") Duration every) {
        this.sender = sender;
        this.every = every;
    }

    public void record(String address, Throwable error) {
        Kind kind = new Kind(address, ErrorSummary.of(error));
        if (counts.size() < MAX_KINDS || counts.containsKey(kind)) {
            counts.merge(kind, 1, Integer::sum);
        } else {
            otherErrors.incrementAndGet();
        }
    }

    @Scheduled(fixedDelayString = "${courtvision.alerts.every:PT15M}", initialDelayString = "${courtvision.alerts.every:PT15M}")
    void flush() {
        List<ErrorTally> tallies = new ArrayList<>();
        for (Kind kind : List.copyOf(counts.keySet())) {
            Integer count = counts.remove(kind); // a request may add to it meanwhile
            if (count != null) {
                tallies.add(new ErrorTally(kind.address(), kind.error(), count));
            }
        }
        int others = otherErrors.getAndSet(0);
        if (tallies.isEmpty() && others == 0) {
            return;
        }
        try {
            sender.send(ErrorEmail.subject(tallies, others),
                    ErrorEmail.body(tallies, others, every));
        } catch (RuntimeException e) {
            log.warn("Couldn't send the error email", e);
        }
    }
}
