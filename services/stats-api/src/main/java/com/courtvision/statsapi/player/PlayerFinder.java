package com.courtvision.statsapi.player;

import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class PlayerFinder {

    private static final String FIND = """
            SELECT p.id,
            p.first_name AS firstName,
            p.last_name AS lastName,
            p.position,
            p.jersey_number AS jerseyNumber,
            t.id AS teamId,
            t.abbreviation AS team,
            MIN(g.season) AS firstSeason,
            MAX(g.season) AS lastSeason,
            COUNT(g.id) AS gamesPlayed
            FROM player p
            LEFT JOIN team t ON t.id = p.team_id
            LEFT JOIN player_game_stats s ON s.player_id = p.id AND s.seconds_played > 0
            LEFT JOIN game g ON g.id = s.game_id AND g.postseason = FALSE
            WHERE CONCAT(p.first_name, ' ', p.last_name) LIKE CONCAT('%', :text, '%')
            GROUP BY p.id, p.first_name, p.last_name, p.position, p.jersey_number,
            t.id, t.abbreviation
            ORDER BY MAX(g.season) DESC, COUNT(g.id) DESC, p.last_name
            LIMIT :limit
            """;
    private final JdbcClient jdbc;

    public PlayerFinder(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public List<PlayerMatch> find(String text, int limit) {
        return jdbc.sql(FIND)
                .param("text", text.trim())
                .param("limit", limit)
                .query(PlayerMatch.class)
                .list();
    }
}