package com.courtvision.statsapi.ingestion;

final class MinutesParser {

    private MinutesParser() {
    }

    static Integer toSeconds(String min) {
        if (min == null || min.isBlank()) {
            return null;
        }
        String[] parts = min.trim().split(":");
        try {
            int minutes = Integer.parseInt(parts[0]);
            int seconds = parts.length > 1 ? Integer.parseInt(parts[1]) : 0;
            return minutes * 60 + seconds;
        } catch (NumberFormatException e) {
            return null;
        }
    }
}
