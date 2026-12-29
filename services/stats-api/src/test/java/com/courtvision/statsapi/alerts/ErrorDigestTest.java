package com.courtvision.statsapi.alerts;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

class ErrorDigestTest {

    /** Keeps what would have been emailed, so the tests can look at it. */
    static class FakeSender implements AlertSender {
        final List<String> subjects = new ArrayList<>();
        final List<String> bodies = new ArrayList<>();

        @Override
        public void send(String subject, String body) {
            subjects.add(subject);
            bodies.add(body);
        }
    }

    FakeSender sender = new FakeSender();
    ErrorDigest digest = new ErrorDigest(sender, Duration.ofMinutes(15));

    static RuntimeException error(String message) {
        RuntimeException error = new RuntimeException(message);
        error.setStackTrace(new StackTraceElement[0]);
        return error;
    }

    @Test
    void flush_withNoErrors_sendsNothing() {
        digest.flush();

        assertThat(sender.subjects).isEmpty();
    }

    @Test
    void flush_sendsOneEmailForAllErrors_thenStartsAgainFromZero() {
        digest.record("GET /api/v1/teams", error("boom"));
        digest.record("GET /api/v1/teams", error("boom"));
        digest.record("GET /api/v1/home", error("bang"));

        digest.flush();
        digest.flush();

        assertThat(sender.subjects).containsExactly("CourtVision: 3 errors on 2 addresses");
        assertThat(sender.bodies.getFirst())
                .contains("2 × GET /api/v1/teams\n    RuntimeException: boom\n")
                .contains("1 × GET /api/v1/home\n    RuntimeException: bang\n");
    }

    @Test
    void record_pastTheLimit_onlyCountsNewKinds() {
        for (int i = 0; i < ErrorDigest.MAX_KINDS + 3; i++) {
            digest.record("GET /api/v1/players/" + i, error("boom"));
        }
        digest.record("GET /api/v1/players/0", error("boom"));  // already listed: counted

        digest.flush();

        assertThat(sender.subjects)
                .containsExactly("CourtVision: 54 errors on 50 addresses");
        assertThat(sender.bodies.getFirst())
                .contains("2 × GET /api/v1/players/0\n")
                .contains("Plus 3 errors on addresses not listed");
    }

    @Test
    void flush_whenSendingFails_doesNotThrow() {
        ErrorDigest failing = new ErrorDigest((subject, body) -> {
            throw new IllegalStateException("SNS is down");
        }, Duration.ofMinutes(15));
        failing.record("GET /api/v1/teams", error("boom"));

        assertThatCode(failing::flush).doesNotThrowAnyException();
    }
}
