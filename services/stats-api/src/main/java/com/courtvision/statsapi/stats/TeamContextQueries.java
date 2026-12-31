package com.courtvision.statsapi.stats;

import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class TeamContextQueries {

    public static final String TEAM_CONTEXT = """
            team_games AS (
                SELECT s.game_id, s.team_id,
                       SUM(s.seconds_played) AS secs,
                       SUM(s.pts)  AS pts,  SUM(s.fgm)  AS fgm,  SUM(s.fga)  AS fga,  SUM(s.fg3a) AS fg3a,
                       SUM(s.fg3m) AS fg3m,
                       SUM(s.fta)  AS fta,  SUM(s.oreb) AS oreb, SUM(s.dreb) AS dreb, SUM(s.reb)  AS reb,
                       SUM(s.turnover) AS tov,
                       SUM(s.ftm) AS ftm, SUM(s.ast) AS ast, SUM(s.stl) AS stl, SUM(s.blk) AS blk, SUM(s.pf) as pf
                FROM player_game_stats s
                JOIN game g ON g.id = s.game_id
                WHERE g.season = :season
                  AND g.postseason = FALSE
                GROUP BY s.game_id, s.team_id
            ),
            matchups AS (
                SELECT t.*,
                       o.pts  AS opp_pts,  o.fgm  AS opp_fgm,  o.fga AS opp_fga, o.fg3a AS opp_fg3a,
                       o.fta  AS opp_fta,  o.oreb AS opp_oreb, o.dreb AS opp_dreb, o.reb AS opp_reb,
                       o.tov  AS opp_tov,
                       0.5 * (  (t.fga + 0.4 * t.fta
                                 - 1.07 * (t.oreb / NULLIF(t.oreb + o.dreb, 0)) * (t.fga - t.fgm) + t.tov)
                              + (o.fga + 0.4 * o.fta
                                 - 1.07 * (o.oreb / NULLIF(o.oreb + t.dreb, 0)) * (o.fga - o.fgm) + o.tov)
                             ) AS poss
                FROM team_games t
                JOIN team_games o ON o.game_id = t.game_id
                                 AND o.team_id <> t.team_id
            )
            """;

    private static final String TEAM_RATINGS = "WITH " + TEAM_CONTEXT + """
            SELECT RANK() OVER (ORDER BY (SUM(m.pts) - SUM(m.opp_pts)) / SUM(m.poss) DESC) AS standing,
                   tm.id            AS teamId,
                   tm.abbreviation  AS team,
                   COUNT(*)         AS gamesPlayed,
                   SUM(m.pts > m.opp_pts) AS wins,
                   SUM(m.pts < m.opp_pts) AS losses,
                   ROUND(48 * SUM(m.poss) / (SUM(m.secs) / 60 / 5), 1)        AS pace,
                   ROUND(100 * SUM(m.pts) / SUM(m.poss), 1)                   AS offRating,
                   ROUND(100 * SUM(m.opp_pts) / SUM(m.poss), 1)               AS defRating,
                   ROUND(100 * (SUM(m.pts) - SUM(m.opp_pts)) / SUM(m.poss), 1) AS netRating
            FROM matchups m
            JOIN team tm ON tm.id = m.team_id
            GROUP BY tm.id, tm.abbreviation
            ORDER BY standing, team
            """;
    private static final String TEAM_RANKINGS = "WITH " + TEAM_CONTEXT + """
            SELECT tm.id AS teamId,
                   tm.abbreviation AS team,
                   tm.name AS name,
                   tm.conference AS conference,
                   COUNT(*) AS gamesPlayed,
                   SUM(m.pts > m.opp_pts) AS wins,
                   SUM(m.pts < m.opp_pts) AS losses,
                   ROUND(100 * (SUM(m.pts) - SUM(m.opp_pts)) / SUM(m.poss), 1) AS netRating,
                   ROUND(100 * SUM(m.pts) / SUM(m.poss), 1) AS offRating,
                   ROUND(100 * SUM(m.opp_pts) / SUM(m.poss), 1) AS defRating,
                   ROUND(48 * SUM(m.poss) / (SUM(m.secs) / 60 / 5), 1) AS pace,
                   ROUND(AVG(m.pts), 1) AS pointsPerGame,
                   ROUND(AVG(m.opp_pts), 1) AS oppPointsPerGame,
                   ROUND(100 * SUM(m.fg3m) / NULLIF(SUM(m.fg3a), 0), 1) AS fg3Pct,
                   ROUND(AVG(m.ast), 1) AS assistsPerGame,
                   ROUND(AVG(m.reb), 1) AS reboundsPerGame,
                   ROUND(AVG(m.tov), 1) AS turnoversPerGame
            FROM matchups m
            JOIN team tm ON tm.id = m.team_id
            GROUP BY tm.id, tm.abbreviation, tm.name, tm.conference
            ORDER BY netRating DESC, team
            """;

    private static final String PLAYER_ADVANCED = "WITH " + TEAM_CONTEXT + """
            , player_context AS (
                SELECT COUNT(*) AS games_played,
                       SUM(s.seconds_played) AS secs,
                       SUM(s.pts)  AS pts,  SUM(s.fgm) AS fgm, SUM(s.fga) AS fga,
                       SUM(s.ftm)  AS ftm,  SUM(s.fta) AS fta,
                       SUM(s.oreb) AS oreb, SUM(s.dreb) AS dreb, SUM(s.reb) AS reb,
                       SUM(s.ast)  AS ast,  SUM(s.stl) AS stl, SUM(s.blk) AS blk,
                       SUM(s.turnover) AS tov,
                       SUM(m.secs) AS tm_secs, SUM(m.fgm) AS tm_fgm, SUM(m.fga) AS tm_fga,
                       SUM(m.fta)  AS tm_fta,  SUM(m.tov) AS tm_tov,
                       SUM(m.oreb) AS tm_oreb, SUM(m.dreb) AS tm_dreb, SUM(m.reb) AS tm_reb,
                       SUM(m.opp_oreb) AS opp_oreb, SUM(m.opp_dreb) AS opp_dreb, SUM(m.opp_reb) AS opp_reb,
                       SUM(m.opp_fga)  AS opp_fga,  SUM(m.opp_fg3a) AS opp_fg3a,
                       SUM(m.poss) AS poss
                FROM player_game_stats s
                JOIN matchups m ON m.game_id = s.game_id
                               AND m.team_id = s.team_id
                WHERE s.player_id = :playerId
                  AND s.seconds_played > 0
            )
            SELECT games_played AS gamesPlayed,
                   ROUND(100 * (fga + 0.44 * fta + tov) * (tm_secs / 5)
                         / NULLIF(secs * (tm_fga + 0.44 * tm_fta + tm_tov), 0), 1)   AS usagePct,
                   ROUND(100 * ast / NULLIF((secs / (tm_secs / 5)) * tm_fgm - fgm, 0), 1) AS assistPct,
                   ROUND(100 * oreb * (tm_secs / 5) / NULLIF(secs * (tm_oreb + opp_dreb), 0), 1) AS offReboundPct,
                   ROUND(100 * dreb * (tm_secs / 5) / NULLIF(secs * (tm_dreb + opp_oreb), 0), 1) AS defReboundPct,
                   ROUND(100 * reb  * (tm_secs / 5) / NULLIF(secs * (tm_reb + opp_reb), 0), 1)   AS totalReboundPct,
                   ROUND(100 * stl  * (tm_secs / 5) / NULLIF(secs * poss, 0), 1)                 AS stealPct,
                   ROUND(100 * blk  * (tm_secs / 5) / NULLIF(secs * (opp_fga - opp_fg3a), 0), 1) AS blockPct,
                   ROUND(100 * tov / NULLIF(fga + 0.44 * fta + tov, 0), 1)                       AS turnoverPct,
                   ROUND((pts + reb + ast + stl + blk - (fga - fgm) - (fta - ftm) - tov)
                         / NULLIF(games_played, 0), 1)                                           AS efficiencyPerGame,
                    ROUND(ast / NULLIF(tov, 0), 2)                                               AS assistToTurnover
            FROM player_context
            """;

    private final JdbcClient jdbc;

    public TeamContextQueries(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public List<TeamRating> teamRatings(int season) {
        return jdbc.sql(TEAM_RATINGS)
                .param("season", season)
                .query(TeamRating.class)
                .list();
    }

    public List<TeamRanking> teamRankings(int season) {
        return jdbc.sql(TEAM_RANKINGS)
                .param("season", season)
                .query(TeamRanking.class)
                .list();
    }

    public PlayerAdvanced playerAdvanced(long playerId, int season) {
        return jdbc.sql(PLAYER_ADVANCED)
                .param("playerId", playerId)
                .param("season", season)
                .query(PlayerAdvanced.class)
                .single();
    }
}
