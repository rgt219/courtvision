package com.courtvision.statsapi.player;

import com.courtvision.statsapi.team.TeamSummary;

public record PlayerResponse(
        Long id, String firstName, String lastName, String position,
        String height, Short weightLbs, String jerseyNumber, String college,
        String country, Short draftYear, Short draftRound, Short draftNumber,
        TeamSummary team) {

    public static PlayerResponse from(Player p) {
        return new PlayerResponse(p.getId(), p.getFirstName(), p.getLastName(), p.getPosition(),
                p.getHeight(), p.getWeightLbs(), p.getJerseyNumber(), p.getCollege(),
                p.getCountry(), p.getDraftYear(), p.getDraftRound(), p.getDraftNumber(),
                TeamSummary.from(p.getTeam()));
    }

}
                          