package com.courtvision.statsapi.leaders;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;

/** The leaderboard minimums for a season, from how many of its games are final. */
@Service
public class SeasonQualifiers {

    private static final int TEAMS = 30;

    private final JdbcClient jdbc;

    public SeasonQualifiers(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public Qualifiers forSeason(int season) {
        long finals = jdbc.sql("""
                SELECT COUNT(*) FROM game
                WHERE season = :season AND postseason = FALSE AND status LIKE 'Final%'
                """)
                .param("season", season)
                .query(Long.class)
                .single();
        // Every game counts for two teams
        return Qualifiers.forTeamGames(finals * 2.0 / TEAMS);
    }
}
