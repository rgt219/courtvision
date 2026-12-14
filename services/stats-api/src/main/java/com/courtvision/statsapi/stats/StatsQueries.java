package com.courtvision.statsapi.stats;

import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class StatsQueries {

  private static final String SEASON_AVERAGES = """
      SELECT COUNT(*)                                            AS gamesPlayed,
             ROUND(SUM(s.seconds_played) / COUNT(*) / 60, 1)     AS minutesPerGame,
             ROUND(AVG(s.pts), 1)                                AS pointsPerGame,
             ROUND(AVG(s.reb), 1)                                AS reboundsPerGame,
             ROUND(AVG(s.ast), 1)                                AS assistsPerGame,
             ROUND(AVG(s.stl), 1)                                AS stealsPerGame,
             ROUND(AVG(s.blk), 1)                                AS blocksPerGame,
             ROUND(AVG(s.turnover), 1)                           AS turnoversPerGame,
             ROUND(100 * SUM(s.fgm)  / NULLIF(SUM(s.fga), 0), 1)  AS fieldGoalPct,
             ROUND(100 * SUM(s.fg3m) / NULLIF(SUM(s.fg3a), 0), 1) AS threePointPct,
             ROUND(100 * SUM(s.ftm)  / NULLIF(SUM(s.fta), 0), 1)  AS freeThrowPct,
             ROUND(100 * SUM(s.pts)
                   / NULLIF(2 * (SUM(s.fga) + 0.44 * SUM(s.fta)), 0), 1) AS trueShootingPct,
             ROUND(100 * (SUM(s.fgm) + 0.5 * SUM(s.fg3m))
                   / NULLIF(SUM(s.fga), 0), 1)                   AS effectiveFgPct,
             ROUND(SUM(s.pts) * 2160 / NULLIF(SUM(s.seconds_played), 0), 1) AS pointsPer36
      FROM player_game_stats s
      JOIN game g ON g.id = s.game_id
      WHERE s.player_id = :playerId
        AND g.season = :season
        AND g.postseason = FALSE
        AND s.seconds_played > 0
      """;

  private static final String GAME_LOG = """
      SELECT ROW_NUMBER() OVER (ORDER BY g.game_date) AS gameNumber,
             g.game_date        AS gameDate,
             opp.abbreviation   AS opponent,
             g.home_team_id = s.team_id AS home,
             CONCAT(s.seconds_played DIV 60, ':', LPAD(s.seconds_played MOD 60, 2, '0')) AS minutes,
             s.pts, s.reb, s.ast, s.stl, s.blk, s.turnover, s.fgm, s.fga,
             ROUND(s.pts + 0.4 * s.fgm - 0.7 * s.fga - 0.4 * (s.fta - s.ftm)
                   + 0.7 * s.oreb + 0.3 * s.dreb + s.stl + 0.7 * s.ast + 0.7 * s.blk
                   - 0.4 * s.pf - s.turnover, 1) AS gameScore,
             ROUND(AVG(s.pts) OVER (ORDER BY g.game_date
                                    ROWS BETWEEN 4 PRECEDING AND CURRENT ROW), 1) AS ptsLast5
      FROM player_game_stats s
      JOIN game g   ON g.id = s.game_id
      JOIN team opp ON opp.id = CASE WHEN g.home_team_id = s.team_id
                                     THEN g.visitor_team_id
                                     ELSE g.home_team_id END
      WHERE s.player_id = :playerId
        AND g.season = :season
        AND g.postseason = FALSE
        AND s.seconds_played > 0
      ORDER BY g.game_date
      """;

  private static final String LEADERS = """
      WITH averages AS (
          SELECT s.player_id,
                 COUNT(*)   AS games_played,
                 AVG(s.pts) AS pts,
                 AVG(s.reb) AS reb,
                 AVG(s.ast) AS ast,
                 AVG(s.stl) AS stl,
                 AVG(s.blk) AS blk,
                 -- true shooting only counts with real volume: at least 5 field goal tries a game,
                 -- or a backup center who only dunks would lead the league
                 CASE WHEN SUM(s.fga) >= 5 * COUNT(*)
                      THEN 100 * SUM(s.pts) / NULLIF(2 * (SUM(s.fga) + 0.44 * SUM(s.fta)), 0)
                 END AS ts
          FROM player_game_stats s
          JOIN game g ON g.id = s.game_id
          WHERE g.season = :season
            AND g.postseason = FALSE
            AND s.seconds_played > 0
          GROUP BY s.player_id
          HAVING COUNT(*) >= :minGames
      )
      SELECT RANK() OVER (ORDER BY a.%s DESC) AS standing,
             p.id                              AS playerId,
             CONCAT(p.first_name, ' ', p.last_name) AS playerName,
             t.abbreviation                    AS team,
             a.games_played                    AS gamesPlayed,
             ROUND(a.%s, 1)                    AS statValue
      FROM averages a
      JOIN player p    ON p.id = a.player_id
      LEFT JOIN team t ON t.id = p.team_id
      WHERE a.%s IS NOT NULL
      ORDER BY standing, playerName
      LIMIT :limit
      """;

  private static final String TEAM_PLAYER_STATS = """
      SELECT p.id                                   AS playerId,
             CONCAT(p.first_name, ' ', p.last_name) AS playerName,
             p.position                             AS position,
             p.jersey_number                        AS jerseyNumber,
             COUNT(*)                                            AS gamesPlayed,
             ROUND(SUM(s.seconds_played) / COUNT(*) / 60, 1)     AS minutesPerGame,
             ROUND(AVG(s.pts), 1)                                AS pointsPerGame,
             ROUND(AVG(s.reb), 1)                                AS reboundsPerGame,
             ROUND(AVG(s.ast), 1)                                AS assistsPerGame,
             ROUND(100 * SUM(s.fgm)  / NULLIF(SUM(s.fga), 0), 1)  AS fieldGoalPct,
             ROUND(100 * SUM(s.fg3m) / NULLIF(SUM(s.fg3a), 0), 1) AS threePointPct,
             ROUND(100 * SUM(s.pts)
                   / NULLIF(2 * (SUM(s.fga) + 0.44 * SUM(s.fta)), 0), 1) AS trueShootingPct
      FROM player_game_stats s
      JOIN game g   ON g.id = s.game_id
      JOIN player p ON p.id = s.player_id
      WHERE s.team_id = :teamId
        AND g.season = :season
        AND g.postseason = FALSE
        AND s.seconds_played > 0
      GROUP BY playerId
      ORDER BY pointsPerGame DESC, playerName
      """;

  private static final String SEASON_LINES = """
      SELECT p.id                                   AS playerId,
             CONCAT(p.first_name, ' ', p.last_name) AS playerName,
             p.position                             AS position,
             t.abbreviation                         AS team,
             COUNT(*)                                             AS gamesPlayed,
             ROUND(SUM(s.seconds_played) / COUNT(*) / 60, 1)      AS minutesPerGame,
             ROUND(AVG(s.pts), 1)                                 AS pointsPerGame,
             ROUND(AVG(s.reb), 1)                                 AS reboundsPerGame,
             ROUND(AVG(s.ast), 1)                                 AS assistsPerGame,
             ROUND(AVG(s.stl), 1)                                 AS stealsPerGame,
             ROUND(AVG(s.blk), 1)                                 AS blocksPerGame,
             ROUND(100 * SUM(s.fgm)  / NULLIF(SUM(s.fga), 0), 1)  AS fieldGoalPct,
             ROUND(100 * SUM(s.fg3m) / NULLIF(SUM(s.fg3a), 0), 1) AS threePointPct,
             ROUND(100 * SUM(s.ftm)  / NULLIF(SUM(s.fta), 0), 1)  AS freeThrowPct,
             ROUND(100 * SUM(s.pts)
                   / NULLIF(2 * (SUM(s.fga) + 0.44 * SUM(s.fta)), 0), 1) AS trueShootingPct
      FROM player_game_stats s
      JOIN game g      ON g.id = s.game_id
      JOIN player p    ON p.id = s.player_id
      LEFT JOIN team t ON t.id = p.team_id
      WHERE g.season = :season
        AND g.postseason = FALSE
        AND s.seconds_played > 0
      GROUP BY p.id, p.first_name, p.last_name, p.position, t.abbreviation
      HAVING COUNT(*) >= :minGames
      """;

  private final JdbcClient jdbc;

  public StatsQueries(JdbcClient jdbc) {
    this.jdbc = jdbc;
  }

  public SeasonAverages seasonAverages(long playerId, int season) {
    return jdbc.sql(SEASON_AVERAGES)
        .param("playerId", playerId)
        .param("season", season)
        .query(SeasonAverages.class)
        .single();
  }

  public List<GameLogLine> gameLog(long playerId, int season) {
    return jdbc.sql(GAME_LOG)
        .param("playerId", playerId)
        .param("season", season)
        .query(GameLogLine.class)
        .list();
  }

  public List<LeaderRow> leaders(LeaderStat stat, int season, int minGames, int limit) {
    return jdbc.sql(LEADERS.formatted(stat.column(), stat.column(), stat.column()))
        .param("season", season)
        .param("minGames", minGames)
        .param("limit", limit)
        .query(LeaderRow.class)
        .list();
  }

  public List<TeamPlayerStats> teamPlayerStats(long id, int season) {
    return jdbc.sql(TEAM_PLAYER_STATS)
        .param("teamId", id)
        .param("season", season)
        .query(TeamPlayerStats.class)
        .list();
  }

  public List<SeasonLine> seasonLines(int season, int minGames) {
    return jdbc.sql(SEASON_LINES)
        .param("season", season)
        .param("minGames", minGames)
        .query(SeasonLine.class)
        .list();
  }
}