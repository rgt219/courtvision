package com.courtvision.statsapi.gamedetail;

import java.util.List;

/**
 * How a game went, from the score after every play: each team's biggest lead
 * and longest
 * run (points in a row with the other team scoring none), how often the lead
 * changed hands,
 * and how often the score was tied (not counting 0-0).
 */
public record GameFlow(
        int homeBiggestLead, int visitorBiggestLead,
        int homeLongestRun, int visitorLongestRun,
        int leadChanges, int timesTied) {

    public static final GameFlow NONE = new GameFlow(0, 0, 0, 0, 0, 0);

    public static GameFlow from(List<ScorePoint> points) {
        int home = 0;
        int visitor = 0;
        int homeBiggestLead = 0;
        int visitorBiggestLead = 0;
        int homeRun = 0;
        int visitorRun = 0;
        int homeLongestRun = 0;
        int visitorLongestRun = 0;
        int leadChanges = 0;
        int timesTied = 0;
        int leader = 0;
        for (ScorePoint point : points) {
            int homeScored = point.homeScore() - home;
            int visitorScored = point.visitorScore() - visitor;
            home = point.homeScore();
            visitor = point.visitorScore();
            if (homeScored == 0 && visitorScored == 0) {
                continue;
            }
            if (homeScored < 0 || visitorScored < 0) {
                homeRun = 0;
                visitorRun = 0;
            } else if (visitorScored == 0) {
                homeRun += homeScored;
                visitorRun = 0;
            } else if (homeScored == 0) {
                visitorRun += visitorScored;
                homeRun = 0;
            } else {
                homeRun = homeScored;
                visitorRun = visitorScored;
            }
            homeLongestRun = Math.max(homeLongestRun, homeRun);
            visitorLongestRun = Math.max(visitorLongestRun, visitorRun);
            int lead = home - visitor;
            homeBiggestLead = Math.max(homeBiggestLead, lead);
            visitorBiggestLead = Math.max(visitorBiggestLead, -lead);
            int now = Integer.signum(lead);
            if (now == 0) {
                timesTied++;
            } else {
                if (leader != 0 && now != leader) {
                    leadChanges++;
                }
                leader = now;
            }
        }
        return new GameFlow(homeBiggestLead, visitorBiggestLead, homeLongestRun, visitorLongestRun, leadChanges,
                timesTied);
    }
}
