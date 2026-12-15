package com.courtvision.statsapi.home;

public record TeamRecord(int wins, int losses) {
    public static final TeamRecord NONE = new TeamRecord(0, 0);
}
