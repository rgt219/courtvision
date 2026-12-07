package com.courtvision.statsapi.stats;

public enum LeaderStat {
    PTS("pts"), REB("reb"), AST("ast"), STL("stl"), BLK("blk"), TS("ts");

    private final String column;

    LeaderStat(String column) {
        this.column = column;
    }

    String column() {
        return column;
    }
}
