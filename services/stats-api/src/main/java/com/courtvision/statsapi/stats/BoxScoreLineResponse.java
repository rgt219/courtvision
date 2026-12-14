package com.courtvision.statsapi.stats;

public record BoxScoreLineResponse(
        Long playerId, String playerName, String team, String minutes,
        Short pts, Short reb, Short oreb, Short dreb, Short ast, Short stl, Short blk,
        Short turnover, Short pf,
        Short fgm, Short fga, Short fg3m, Short fg3a, Short ftm, Short fta) {
    public static BoxScoreLineResponse from(PlayerGameStats s) {
        return new BoxScoreLineResponse(
                s.getPlayer().getId(),
                s.getPlayer().getFirstName() + " " + s.getPlayer().getLastName(),
                s.getTeam().getAbbreviation(),
                formatMinutes(s.getSecondsPlayed()),
                s.getPts(), s.getReb(), s.getOreb(), s.getDreb(), s.getAst(), s.getStl(),
                s.getBlk(),
                s.getTurnover(), s.getPf(),
                s.getFgm(), s.getFga(), s.getFg3m(), s.getFg3a(), s.getFtm(), s.getFta());
    }

    static String formatMinutes(Integer seconds) {
        return seconds == null ? null : "%d:%02d".formatted(seconds / 60, seconds % 60);
    }
}
