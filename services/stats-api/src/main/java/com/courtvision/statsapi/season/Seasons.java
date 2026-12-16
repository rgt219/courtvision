package com.courtvision.statsapi.season;

import java.time.LocalDate;
import java.time.Month;

public final class Seasons {
    public static final int CURRENT = 2026;

    public static final String CURRENT_TEXT = "" + CURRENT;

    private Seasons() {
    }

    public static int forDate(LocalDate date) {
        boolean newSeasonStarted = date.getMonth().compareTo(Month.AUGUST) >= 0;
        return newSeasonStarted ? date.getYear() : date.getYear() - 1;
    }
}
