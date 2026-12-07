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
                   SUM(m.ast)       AS ast,
                   SUM(m.poss)      AS poss
            FROM matchups m
            GROUP BY m.team_id
            """;

    private static final String STINTS = "WITH " + TEAM_CONTEXT + """
            SELECT s.player_id AS playerId,
                   CONCAT(p.first_name, ' ', p.last_name) AS player,
                   s.team_id      AS teamId,
                   t.abbreviation AS team,
                   COUNT(*)       AS games,
                   SUM(s.seconds_played) / 60 AS minutes,
                   SUM(s.pts)  AS pts,  SUM(s.fgm)  AS fgm,  SUM(s.fga) AS fga, SUM(s.fg3m) AS fg3m,
                   SUM(s.ftm)  AS ftm,  SUM(s.fta)  AS fta,
                   SUM(s.oreb) AS oreb, SUM(s.dreb) AS dreb, SUM(s.reb) AS reb,
                   SUM(s.ast)  AS ast,  SUM(s.stl)  AS stl,  SUM(s.blk) AS blk,
                   SUM(s.turnover) AS tov, SUM(s.pf) AS pf,
                   SUM(m.secs) / 60 AS tmMinutes,
                   SUM(m.pts)  AS tmPts, SUM(m.fga) AS tmFga, SUM(m.fta) AS tmFta,
                   SUM(m.ast)  AS tmAst, SUM(m.reb) AS tmReb, SUM(m.stl) AS tmStl,
                   SUM(m.blk)  AS tmBlk, SUM(m.pf)  AS tmPf,
                   SUM(m.poss) AS poss
            FROM player_game_stats s
            JOIN matchups m ON m.game_id = s.game_id
                           AND m.team_id = s.team_id
            JOIN player p ON p.id = s.player_id
            JOIN team t   ON t.id = s.team_id
            WHERE s.seconds_played > 0
            GROUP BY s.player_id, p.first_name, p.last_name, s.team_id, t.abbreviation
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