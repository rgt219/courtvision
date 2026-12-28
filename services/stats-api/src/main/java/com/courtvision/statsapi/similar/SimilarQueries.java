package com.courtvision.statsapi.similar;

import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class SimilarQueries {

    private static final String PROFILES = """
                WITH stints AS (
            SELECT s.player_id, g.season, s.team_id,
            COUNT(*) AS games,
            MAX(g.game_date) AS last_game,
            SUM(s.seconds_played) AS secs,
            COALESCE(SUM(s.pts), 0) AS pts,
            COALESCE(SUM(s.reb), 0) AS reb,
            COALESCE(SUM(s.ast), 0) AS ast,
            COALESCE(SUM(s.stl), 0) AS stl,
            COALESCE(SUM(s.blk), 0) AS blk,
            COALESCE(SUM(s.fg3a), 0) AS fg3a,
            COALESCE(SUM(s.fga), 0) AS fga,
            COALESCE(SUM(s.fta), 0) AS fta
            FROM player_game_stats s
            JOIN game g ON g.id = s.game_id
            WHERE g.season >= :fromSeason
            AND g.postseason = FALSE
            AND s.seconds_played > 0
            GROUP BY s.player_id, g.season, s.team_id
            )
            SELECT st.player_id AS playerId,
            CONCAT(p.first_name, ' ', p.last_name) AS player,
            st.season AS season,
            SUBSTRING_INDEX(
            GROUP_CONCAT(t.abbreviation ORDER BY st.games DESC, st.last_game DESC),
            ',', 1) AS team,
            SUM(st.games) AS gamesPlayed,
            SUM(st.secs) / SUM(st.games) / 60 AS minutes,
            SUM(st.pts) / SUM(st.games) AS points,
            SUM(st.reb) / SUM(st.games) AS rebounds,
            SUM(st.ast) / SUM(st.games) AS assists,
            SUM(st.stl) / SUM(st.games) AS steals,
            SUM(st.blk) / SUM(st.games) AS blocks,
            SUM(st.fg3a) / SUM(st.games) AS threesAttempted,
            100 * SUM(st.pts)
            / (2 * (SUM(st.fga) + 0.44 * SUM(st.fta))) AS trueShootingPct
            FROM stints st
            JOIN player p ON p.id = st.player_id
            JOIN team t ON t.id = st.team_id
            GROUP BY st.player_id, p.first_name, p.last_name, st.season
            HAVING SUM(st.games) >= :minGames
            AND SUM(st.secs) / SUM(st.games) >= :minMinutes * 60
            AND SUM(st.fga) + SUM(st.fta) > 0
            ORDER BY st.season, st.player_id

                """;

    private final JdbcClient jdbc;

    public SimilarQueries(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public List<SeasonProfile> profiles(int fromSeason, int minGames, int minMinutes) {
        return jdbc.sql(PROFILES)
                .param("fromSeason", fromSeason)
                .param("minGames", minGames)
                .param("minMinutes", minMinutes)
                .query(SeasonProfile.class)
                .list();
    }

}
