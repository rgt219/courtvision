package com.courtvision.statsapi.ingestion.balldontlie;

import java.time.LocalDate;

/**
 * Which game dates to ask balldontlie for. {@link #ALL} means no date filter: the whole
 * season.
 */
public record DateRange(LocalDate start, LocalDate end) {

    public static final DateRange ALL = new DateRange(null, null);

    public boolean isAll() {
        return start == null && end == null;
    }

    @Override
    public String toString() {
        return isAll() ? "the whole season" : start + " to " + end;
    }
}
