package com.courtvision.statsapi.game;

import com.courtvision.statsapi.team.TeamSummary;
import java.time.LocalDate;

public record GameResponse(
        Long id, LocalDate date, Short season, boolean postseason, String status,
        TeamSummary homeTeam, Short homeTeamScore,
        TeamSummary visitorTeam, Short visitorTeamScore) {
    public static GameResponse from(Game g) {
        return new GameResponse(g.getId(), g.getGameDate(), g.getSeason(), g.isPostseason(),
                g.getStatus(),
                TeamSummary.from(g.getHomeTeam()), g.getHomeTeamScore(),
                TeamSummary.from(g.getVisitorTeam()), g.getVisitorTeamScore());
    }
}
