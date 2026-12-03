package com.courtvision.statsapi.team;

public record TeamResponse(Long id, String abbreviation, String city, String name, String fullName, String conference,
        String division) {
    public static TeamResponse from(Team t) {
        return new TeamResponse(t.getId(), t.getAbbreviation(), t.getCity(), t.getName(), t.getFullName(),
                t.getConference(), t.getDivision());
    }
}
