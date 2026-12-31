package com.courtvision.statsapi.stats;

/**
 * The first season each stat was recorded in NBA box scores (a season is the year it
 * starts: 1973 is 1973-74). Before then the stat is NULL in every line, so pages say "not
 * recorded" instead of showing a zero.
 */
public final class Eras {

    /** Steals, blocks, and offensive and defensive rebounds: 1973-74. */
    public static final int STEALS_BLOCKS_OREB = 1973;

    /** Turnovers: 1977-78. Impact stats (PER, BPM) need them, so they start here too. */
    public static final int TURNOVERS = 1977;

    /** Three-pointers: 1979-80, the season the line was added. */
    public static final int THREES = 1979;

    private Eras() {
    }
}
