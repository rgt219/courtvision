package com.courtvision.statsapi.leaders;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;

/** The leaderboard minimums for a season, from how many of its games are final. */
@Service
public class SeasonQualifiers {

    /**
     * Games played by the average team so far: every final game counts for two teams.
     * The league had 8 to 30 teams over the years, so they're counted from that season's
     * games (scheduled ones too, so a team that hasn't hosted yet still counts).
     */
    private static final String TEAM_GAMES = """
            SELECT (SELECT COUNT(*) FROM game
                    WHERE season = :season AND postseason = FALSE
                      AND status LIKE 'Final%') * 2.0
                   / NULLIF((SELECT COUNT(DISTINCT home_team_id) FROM game
                             WHERE season = :season AND postseason = FALSE), 0)
            """;

    private final JdbcClient jdbc;

    public SeasonQualifiers(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public Qualifiers forSeason(int season) {
        Double teamGames = jdbc.sql(TEAM_GAMES)
                .param("season", season)
                .query(Double.class)
                .optional()
                .orElse(null);
        // No games that season: nobody has played yet
        return Qualifiers.forTeamGames(teamGames == null ? 0 : teamGames);
    }
}
