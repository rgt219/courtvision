package com.courtvision.statsapi.alerts;

import java.time.Duration;
import java.util.Comparator;
import java.util.List;

final class ErrorEmail {

    static final String LOGS = "https://us-east-1.console.aws.amazon.com/cloudwatch/home"
            + "?region=us-east-1#logsV2:log-groups/log-group/$252Fecs$252Fcourtvision";

    private ErrorEmail() {
    }

    static String subject(List<ErrorTally> tallies, int otherErrors) {
        int errors = total(tallies, otherErrors);
        long addresses = tallies.stream().map(ErrorTally::address).distinct().count();
        return "CourtVision: " + plural(errors, "error") + " on " + plural(addresses, "address", "addresses");
    }

    static String body(List<ErrorTally> tallies, int otherErrors, Duration window) {
        StringBuilder text = new StringBuilder()
                .append("The API answered ")
                .append(plural(total(tallies, otherErrors), "request"))
                .append(" with a 500 in the last ")
                .append(plural(window.toMinutes(), "minute"))
                .append(".\n\n");
        tallies.stream()
                .sorted(Comparator.comparingInt(ErrorTally::count).reversed()
                        .thenComparing(ErrorTally::address))
                .forEach(tally -> text
                        .append(tally.count()).append(" × ").append(tally.address())
                        .append("\n    ").append(tally.error()).append("\n"));
        if (otherErrors > 0) {
            text.append("\nPlus ").append(plural(otherErrors, "error"))
                    .append(": on addresses ont listed (the list is full).\n");
        }
        return text.append("\nFull stack traces: CloudWatch Logs, /ecs/courtvision,")
                .append(" streams starting stats-api\n")
                .append(LOGS).append("\n")
                .toString();
    }

    private static int total(List<ErrorTally> tallies, int otherErrors) {
        return tallies.stream().mapToInt(ErrorTally::count).sum() + otherErrors;
    }

    private static String plural(long n, String one) {
        return plural(n, one, one + "s");
    }

    private static String plural(long n, String one, String many) {
        return n + " " + (n == 1 ? one : many);
    }
}
