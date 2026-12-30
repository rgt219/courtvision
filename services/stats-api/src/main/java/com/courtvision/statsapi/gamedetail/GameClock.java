package com.courtvision.statsapi.gamedetail;

/**
 * Turns a period and its clock (time left) into seconds since tip-off, so every
 * play, shot
 * and win-probability point can sit on one timeline across quarters and
 * overtimes.
 */
public final class GameClock {

    static final int QUARTER = 12 * 60;
    static final int OVERTIME = 5 * 60;

    private GameClock() {
    }

    /** "11:32" → 692; "45.3" (the last minute is in seconds) → 45; junk → null. */
    public static Integer secondsLeft(String clock) {
        if (clock == null || clock.isBlank()) {
            return null;
        }
        try {
            String text = clock.trim();
            int colon = text.indexOf(':');
            double seconds = colon < 0
                    ? Double.parseDouble(text)
                    : Integer.parseInt(text.substring(0, colon)) * 60
                            + Double.parseDouble(text.substring(colon + 1));
            return (int) Math.floor(seconds);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    /**
     * Period 2 with 6:00 left → 720 + 360 = 1080. Overtimes (period 5 on): 5
     * minutes.
     */
    public static Integer elapsedSeconds(int period, String clock) {
        Integer left = secondsLeft(clock);
        if (left == null || period < 1) {
            return null;
        }
        int start = period <= 4
                ? (period - 1) * QUARTER
                : 4 * QUARTER + (period - 5) * OVERTIME;

        int length = period <= 4 ? QUARTER : OVERTIME;
        return start + Math.max(0, length - left);
    }
}
