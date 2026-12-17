package com.courtvision.statsapi.ingestion;

import java.util.List;
import java.util.stream.IntStream;

public record SeasonRange(int from, int to) {

    public static final int FIRST_SEASON = 1946;

    public SeasonRange {
        if (from < FIRST_SEASON || to < from) {
            throw new IllegalArgumentException(
                    "Seasons run from " + FIRST_SEASON + " or later, oldest first: " + from + " to " + to);
        }
    }

    public List<Integer> newestFirst() {
        return IntStream.iterate(to, season -> season >= from, season -> season - 1)
                .boxed()
                .toList();
    }
}