package com.courtvision.statsapi.seasoncheck;

import java.util.List;
import java.util.Map;

/** The email sent when seasons fail: each season, its failing pages, and the suspects. */
final class SeasonCheckEmail {

    private SeasonCheckEmail() {
    }

    /** 1980 → "1980-81"; 1999 → "1999-00". */
    static String label(int season) {
        return String.format("%d-%02d", season, (season + 1) % 100);
    }

    static String subject(SeasonCheckResult result) {
        int failed = result.failedSeasons().size();
        return "CourtVision: " + failed + (failed == 1 ? " season" : " seasons")
                + " failed the nightly check";
    }

    static String body(SeasonCheckResult result, Map<Integer, List<MissingStats>> missing) {
        List<Integer> failed = result.failedSeasons();
        StringBuilder text = new StringBuilder()
                .append("The nightly check loaded the leaders pages of ")
                .append(result.seasonsChecked()).append(" seasons in ")
                .append(result.seconds()).append(" seconds. ")
                .append(failed.size()).append(failed.size() == 1 ? " season" : " seasons")
                .append(" failed; visitors get a 500 on those pages.\n");
        for (int season : failed) {
            text.append("\n").append(label(season)).append(" (?season=").append(season)
                    .append(")\n");
            result.failures().stream()
                    .filter(failure -> failure.season() == season)
                    .forEach(failure -> text.append("    ").append(failure.page())
                            .append(": ").append(failure.error()).append("\n"));
            List<MissingStats> players = missing.getOrDefault(season, List.of());
            if (players.isEmpty()) {
                text.append("    No box scores with a missing stat that season.\n");
            } else {
                text.append("    Box scores with a missing stat, the most first:\n");
                players.forEach(player -> text.append("      ").append(player.player())
                        .append(" (id ").append(player.playerId()).append("): ")
                        .append(player.games())
                        .append(player.games() == 1 ? " game\n" : " games\n"));
            }
        }
        return text
                .append("\nThe full errors are in the ingest task's log (CloudWatch Logs,")
                .append(" /ecs/courtvision, streams starting ingest), on lines starting")
                .append(" \"Season check:\".\n")
                .toString();
    }
}
