package com.courtvision.statsapi.impact;

import static com.courtvision.statsapi.stats.TeamContextQueries.TEAM_CONTEXT;

import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class ImpactQueries {

    private static final String LEAGUE_TOTALS = "WITH " + TEAM_CONTEXT + """
            SELECT COALESCE(SUM(m.pts), 0)  AS pts,
                   COALESCE(SUM(m.fgm), 0)  AS fgm,
                   COALESCE(SUM(m.fga), 0)  AS fga,
                   COALESCE(SUM(m.ftm), 0)  AS ftm,
                   COALESCE(SUM(m.fta), 0)  AS fta,
                   COALESCE(SUM(m.oreb), 0) AS oreb,
                   COALESCE(SUM(m.reb), 0)  AS reb,
                   COALESCE(SUM(m.ast), 0)  AS ast,
                   COALESCE(SUM(m.pf), 0)   AS pf,
                   COALESCE(SUM(m.tov), 0)  AS tov,
                   COALESCE(SUM(m.poss), 0) AS poss,
                   COALESCE(SUM(m.secs), 0) / 60 AS teamMinutes
            FROM matchups m
            """;

    private static final String TEAM_SEASONS = "WITH " + TEAM_CONTEXT + """
            SELECT m.team_id        AS teamId,
                   COUNT(*)         AS games,
                   SUM(m.secs) / 60 AS minutes,
                   SUM(m.pts)       AS pts,
                   SUM(m.opp_pts)   AS oppPts,
                   SUM(m.fgm)       AS fgm,
                   COALESCE(SUM(m.ast), 0) AS ast,
                   SUM(m.poss)      AS poss
            FROM matchups m
            GROUP BY m.team_id
            HAVING SUM(m.poss) > 0
            """;

    /**
     * Some old box scores never recorded a stat (steals, turnovers, offensive or defensive
     * rebounds), so a player's sum can be NULL, and one NULL would fail the whole season.
     * A missing stat counts as 0, except defensive rebounds: total minus offensive.
     * HAVING leaves out anyone with no possessions, because there is nothing to divide by.
     */
    private static final String STINTS = "WITH " + TEAM_CONTEXT + """
            SELECT s.player_id AS playerId,
                   CONCAT(p.first_name, ' ', p.last_name) AS player,
                   s.team_id      AS teamId,
                   t.abbreviation AS team,
                   COUNT(*)       AS games,
                   SUM(s.seconds_played) / 60 AS minutes,
                   COALESCE(SUM(s.pts), 0)  AS pts,
                   COALESCE(SUM(s.fgm), 0)  AS fgm,  COALESCE(SUM(s.fga), 0) AS fga,
                   COALESCE(SUM(s.fg3m), 0) AS fg3m,
                   COALESCE(SUM(s.ftm), 0)  AS ftm,  COALESCE(SUM(s.fta), 0) AS fta,
                   COALESCE(SUM(s.oreb), 0) AS oreb,
                   COALESCE(SUM(COALESCE(s.dreb, s.reb - COALESCE(s.oreb, 0))), 0) AS dreb,
                   COALESCE(SUM(s.reb), 0)  AS reb,
                   COALESCE(SUM(s.ast), 0)  AS ast,  COALESCE(SUM(s.stl), 0) AS stl,
                   COALESCE(SUM(s.blk), 0)  AS blk,
                   COALESCE(SUM(s.turnover), 0) AS tov, COALESCE(SUM(s.pf), 0) AS pf,
                   SUM(m.secs) / 60 AS tmMinutes,
                   COALESCE(SUM(m.pts), 0) AS tmPts, COALESCE(SUM(m.fga), 0) AS tmFga,
                   COALESCE(SUM(m.fta), 0) AS tmFta, COALESCE(SUM(m.ast), 0) AS tmAst,
                   COALESCE(SUM(m.reb), 0) AS tmReb, COALESCE(SUM(m.stl), 0) AS tmStl,
                   COALESCE(SUM(m.blk), 0) AS tmBlk, COALESCE(SUM(m.pf), 0)  AS tmPf,
                   SUM(m.poss) AS poss
            FROM player_game_stats s
            JOIN matchups m ON m.game_id = s.game_id
                           AND m.team_id = s.team_id
            JOIN player p ON p.id = s.player_id
            JOIN team t   ON t.id = s.team_id
            WHERE s.seconds_played > 0
            GROUP BY s.player_id, p.first_name, p.last_name, s.team_id, t.abbreviation
            HAVING SUM(m.poss) > 0
            ORDER BY s.player_id, minutes DESC
            """;

    private final JdbcClient jdbc;

    public ImpactQueries(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public LeagueTotals leagueTotals(int season) {
        return jdbc.sql(LEAGUE_TOTALS)
                .param("season", season)
                .query(LeagueTotals.class)
                .single();
    }

    public List<TeamSeason> teamSeasons(int season) {
        return jdbc.sql(TEAM_SEASONS)
                .param("season", season)
                .query(TeamSeason.class)
                .list();
    }

    public List<Stint> stints(int season) {
        return jdbc.sql(STINTS)
                .param("season", season)
                .query(Stint.class)
                .list();
    }
}