package com.courtvision.statsapi.team;

public record TeamSummary(Long id, String abbreviation, String fullName) {

    public static TeamSummary from(Team team) {
        return team == null ? null : new TeamSummary(team.getId(), team.getAbbreviation(), team.getFullName());
    }
}
