package com.courtvision.statsapi.stats;

import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class StatsQueries {

  private static final String SEASON_AVERAGES = """
      SELECT COUNT(*)                                            AS gamesPlayed,
             -- NULLIF: 0 seconds is "not recorded", and AVG skips NULLs
             ROUND(AVG(NULLIF(s.seconds_played, 0)) / 60, 1) AS minutesPerGame,
             NULL                                                AS minutesPerGame,
             ROUND(AVG(s.pts), 1)                                AS pointsPerGame,
             ROUND(AVG(s.reb), 1)                                AS reboundsPerGame,
             ROUND(AVG(s.ast), 1)                                AS assistsPerGame,
             ROUND(AVG(s.stl), 1)                                AS stealsPerGame,
             ROUND(AVG(s.blk), 1)                                AS blocksPerGame,
             ROUND(AVG(s.turnover), 1)                           AS turnoversPerGame,
             ROUND(100 * SUM(s.fgm)  / NULLIF(SUM(s.fga), 0), 1)  AS fieldGoalPct,
             ROUND(100 * SUM(s.fg3m) / NULLIF(SUM(s.fg3a), 0), 1) AS threePointPct,
             ROUND(100 * SUM(s.ftm)  / NULLIF(SUM(s.fta), 0), 1)  AS freeThrowPct,
             ROUND(100 * SUM(s.shot_pts)
             / NULLIF(2 * (SUM(s.fga) + 0.44 * SUM(s.shot_fta)), 0), 1)
             AS trueShootingPct,
             -- no threes before 1979-80: then eFG% is plain FG%
             ROUND(100 * (SUM(s.fgm) + 0.5 * COALESCE(SUM(s.fg3m), 0))
             / NULLIF(SUM(s.fga), 0), 1) AS effectiveFgPct,
             -- only the points scored in games with minutes, per 36 of those minutes
             ROUND(SUM(IF(s.seconds_played > 0, s.pts, NULL)) * 2160
             / NULLIF(SUM(s.seconds_played), 0), 1) AS pointsPer36,
             -- how many games recorded each stat (COUNT skips NULLs)
             COUNT(NULLIF(s.seconds_played, 0)) AS minutesGames,
             COUNT(s.reb) AS reboundGames,
             COUNT(s.ast) AS assistGames,
             COUNT(s.stl) AS stealGames,
             COUNT(s.blk) AS blockGames,
             COUNT(s.turnover) AS turnoverGames,
             COUNT(s.fga) AS shotGames
      FROM player_game_stats s
      JOIN game g ON g.id = s.game_id
      WHERE s.player_id = :playerId
        AND g.season = :season
        AND g.postseason = FALSE
        AND s.played
      """;

  private static final String GAME_LOG = """
      SELECT ROW_NUMBER() OVER (ORDER BY g.game_date) AS gameNumber,
             g.game_date        AS gameDate,
             opp.abbreviation   AS opponent,
             opp.id AS opponentId,
             g.home_team_id = s.team_id AS home,
             g.id AS gameId,
            CASE WHEN g.home_team_id = s.team_id THEN g.home_team_score
            ELSE g.visitor_team_score END AS teamScore,
            CASE WHEN g.home_team_id = s.team_id THEN g.visitor_team_score
            ELSE g.home_team_score END AS opponentScore,
             IF(s.seconds_played > 0, CONCAT(s.seconds_played DIV 60, ':',
                LPAD(s.seconds_played MOD 60, 2, '0')), NULL) AS minutes,
             s.pts, s.reb, s.ast, s.stl, s.blk, s.turnover, s.fgm, s.fga, s.fg3m, s.fg3a, s.ftm, s.fta,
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
        AND s.played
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
                 -- (games with shots recorded: before 1979-80, some have none)
                 CASE WHEN SUM(s.fga) >= 5 * COUNT(s.fga)
                      THEN 100 * SUM(s.shot_pts)
                           / NULLIF(2 * (SUM(s.fga) + 0.44 * SUM(s.shot_fta)), 0)
                 END AS ts
          FROM player_game_stats s
          JOIN game g ON g.id = s.game_id
          WHERE g.season = :season
            AND g.postseason = FALSE
            AND s.played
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
             ROUND(AVG(NULLIF(s.seconds_played, 0)) / 60, 1)     AS minutesPerGame,
             ROUND(AVG(s.pts), 1)                                AS pointsPerGame,
             ROUND(AVG(s.reb), 1)                                AS reboundsPerGame,
             ROUND(AVG(s.ast), 1)                                AS assistsPerGame,
             ROUND(100 * SUM(s.fgm)  / NULLIF(SUM(s.fga), 0), 1)  AS fieldGoalPct,
             ROUND(100 * SUM(s.fg3m) / NULLIF(SUM(s.fg3a), 0), 1) AS threePointPct,
             ROUND(100 * SUM(s.shot_pts)
                   / NULLIF(2 * (SUM(s.fga) + 0.44 * SUM(s.shot_fta)), 0), 1)
                     AS trueShootingPct
      FROM player_game_stats s
      JOIN game g   ON g.id = s.game_id
      JOIN player p ON p.id = s.player_id
      WHERE s.team_id = :teamId
        AND g.season = :season
        AND g.postseason = FALSE
        AND s.played
      GROUP BY playerId
      ORDER BY pointsPerGame DESC, playerName
      """;

  private static final String SEASON_LINES = """
      SELECT p.id                                   AS playerId,
             CONCAT(p.first_name, ' ', p.last_name) AS playerName,
             p.position                             AS position,
             t.abbreviation                         AS team,
             COUNT(*)                                             AS gamesPlayed,
             ROUND(AVG(NULLIF(s.seconds_played, 0)) / 60, 1)      AS minutesPerGame,
             ROUND(AVG(s.pts), 1)                                 AS pointsPerGame,
             ROUND(AVG(s.reb), 1)                                 AS reboundsPerGame,
             ROUND(AVG(s.ast), 1)                                 AS assistsPerGame,
             ROUND(AVG(s.stl), 1)                                 AS stealsPerGame,
             ROUND(AVG(s.blk), 1)                                 AS blocksPerGame,
             ROUND(100 * SUM(s.fgm)  / NULLIF(SUM(s.fga), 0), 1)  AS fieldGoalPct,
             ROUND(100 * SUM(s.fg3m) / NULLIF(SUM(s.fg3a), 0), 1) AS threePointPct,
             ROUND(100 * SUM(s.ftm)  / NULLIF(SUM(s.fta), 0), 1)  AS freeThrowPct,
             ROUND(100 * SUM(s.shot_pts)
                   / NULLIF(2 * (SUM(s.fga) + 0.44 * SUM(s.shot_fta)), 0), 1)
                     AS trueShootingPct
      FROM player_game_stats s
      JOIN game g      ON g.id = s.game_id
      JOIN player p    ON p.id = s.player_id
      LEFT JOIN team t ON t.id = p.team_id
      WHERE g.season = :season
        AND g.postseason = FALSE
        AND s.played
      GROUP BY p.id, p.first_name, p.last_name, p.position, t.abbreviation
      HAVING COUNT(*) >= :minGames
      """;

  /**
   * Every regular-season game a player played against a team. "Against" means the
   * team was
   * on the other side: games he played for that team (before or after a trade)
   * don't count.
   */
  private static final String VS_TEAM = """
      WITH vs AS (
      SELECT g.id AS gameId,
      g.game_date AS gameDate,
      g.season AS season,
      g.home_team_id = s.team_id AS home,
      CASE WHEN g.home_team_id = s.team_id THEN g.home_team_score
      ELSE g.visitor_team_score END AS teamScore,
      CASE WHEN g.home_team_id = s.team_id THEN g.visitor_team_score
      ELSE g.home_team_score END AS opponentScore,
      s.seconds_played, s.pts, s.reb, s.oreb, s.dreb, s.ast, s.stl, s.blk,
      s.turnover, s.pf, s.fgm, s.fga, s.fg3m, s.fg3a, s.ftm, s.fta,
      s.shot_pts, s.shot_fta
      FROM player_game_stats s
      JOIN game g ON g.id = s.game_id
      WHERE s.player_id = :playerId
      AND :teamId IN (g.home_team_id, g.visitor_team_id)
      AND s.team_id <> :teamId
      AND g.postseason = FALSE
      AND s.played
      )
      """;

  /**
   * Averages over the games in `vs`. The two %s: the season column, then the
   * grouping.
   */
  private static final String VS_TEAM_LINE = """
      SELECT %s AS season,
      COUNT(*) AS gamesPlayed,
      COALESCE(SUM(teamScore > opponentScore), 0) AS wins,
      COALESCE(SUM(teamScore < opponentScore), 0) AS losses,
      ROUND(AVG(NULLIF(seconds_played, 0)) / 60, 1) AS minutesPerGame,
      ROUND(AVG(pts), 1) AS pointsPerGame,
      ROUND(AVG(reb), 1) AS reboundsPerGame,
      ROUND(AVG(ast), 1) AS assistsPerGame,
      ROUND(100 * SUM(fgm) / NULLIF(SUM(fga), 0), 1) AS fieldGoalPct,
      ROUND(100 * SUM(fg3m) / NULLIF(SUM(fg3a), 0), 1) AS threePointPct,
      ROUND(100 * SUM(ftm) / NULLIF(SUM(fta), 0), 1) AS freeThrowPct,
      ROUND(100 * SUM(shot_pts)
      / NULLIF(2 * (SUM(fga) + 0.44 * SUM(shot_fta)), 0), 1) AS trueShootingPct
      FROM vs
      %s
      """;

  /**
   * No GROUP BY: one row, even when they never met (then 0 games and null
   * averages).
   */
  private static final String VS_TEAM_CAREER = VS_TEAM + VS_TEAM_LINE.formatted("NULL", "");
  private static final String VS_TEAM_SEASONS = VS_TEAM
      + VS_TEAM_LINE.formatted("season", "GROUP BY season ORDER BY season DESC");
  private static final String VS_TEAM_GAMES = VS_TEAM + """
      SELECT gameId, gameDate, season, home,
      CASE WHEN teamScore > opponentScore THEN 'W' ELSE 'L' END AS result,
      teamScore, opponentScore,
      IF(seconds_played > 0, CONCAT(seconds_played DIV 60, ':',
      LPAD(seconds_played MOD 60, 2, '0')), NULL) AS minutes,
      pts, reb, ast, stl, blk, turnover, fgm, fga, fg3m, fg3a, ftm, fta,
      ROUND(pts + 0.4 * fgm - 0.7 * fga - 0.4 * (fta - ftm) + 0.7 * oreb + 0.3 * dreb
      + stl + 0.7 * ast + 0.7 * blk - 0.4 * pf - turnover, 1) AS gameScore
      FROM vs
      ORDER BY gameDate DESC
      """;

  private static final String CAREER_LINE = """
      SELECT %s AS season,
      %s AS team,
      COUNT(*) AS gamesPlayed,
      COALESCE(SUM(s.pts), 0) AS points,
      COALESCE(SUM(s.reb), 0) AS rebounds,
      COALESCE(SUM(s.ast), 0) AS assists,
      ROUND(AVG(NULLIF(s.seconds_played, 0)) / 60, 1) AS minutesPerGame,
      ROUND(AVG(s.pts), 1) AS pointsPerGame,
      ROUND(AVG(s.reb), 1) AS reboundsPerGame,
      ROUND(AVG(s.ast), 1) AS assistsPerGame,
      ROUND(AVG(s.stl), 1) AS stealsPerGame,
      ROUND(AVG(s.blk), 1) AS blocksPerGame,
      ROUND(100 * SUM(s.fgm) / NULLIF(SUM(s.fga), 0), 1) AS fieldGoalPct,
      ROUND(100 * SUM(s.fg3m) / NULLIF(SUM(s.fg3a), 0), 1) AS threePointPct,
      ROUND(100 * SUM(s.ftm) / NULLIF(SUM(s.fta), 0), 1) AS freeThrowPct,
      ROUND(100 * SUM(s.shot_pts)
      / NULLIF(2 * (SUM(s.fga) + 0.44 * SUM(s.shot_fta)), 0), 1)
        AS trueShootingPct,
      COUNT(NULLIF(s.seconds_played, 0)) AS minutesGames,
      COUNT(s.reb) AS reboundGames,
      COUNT(s.ast) AS assistGames,
      COUNT(s.stl) AS stealGames,
      COUNT(s.blk) AS blockGames,
      COUNT(s.fga) AS shotGames
      FROM player_game_stats s
      JOIN game g ON g.id = s.game_id
      JOIN team t ON t.id = s.team_id
      WHERE s.player_id = :playerId
      AND g.postseason = FALSE
      AND s.played
      %s
      """;

  private static final String CAREER_TOTALS = CAREER_LINE.formatted("NULL", "NULL", "");

  private static final String CAREER_SEASONS = CAREER_LINE.formatted(
      "g.season",
      "GROUP_CONCAT(DISTINCT t.abbreviation ORDER BY t.abbreviation SEPARATOR '/')",
      "GROUP BY g.season ORDER BY g.season DESC");

  /**
   * Every team he played for, a row per season and team, newest season first.
   * Within a
   * season, the team he played the most games for comes first; a tie goes to the
   * team he
   * played for last.
   */
  private static final String CAREER_TEAMS = """
      SELECT g.season AS season,
      t.id AS id,
      t.abbreviation AS abbreviation,
      t.full_name AS fullName,
      COUNT(*) AS gamesPlayed
      FROM player_game_stats s
      JOIN game g ON g.id = s.game_id
      JOIN team t ON t.id = s.team_id
      WHERE s.player_id = :playerId
      AND g.postseason = FALSE
      AND s.played
      GROUP BY g.season, t.id, t.abbreviation, t.full_name
      ORDER BY g.season DESC, gamesPlayed DESC, MAX(g.game_date) DESC
      """;

  private static final String SPLITS = """
      WITH games AS (
      SELECT g.game_date,
      g.home_team_id = s.team_id AS home,
      (CASE WHEN g.home_team_id = s.team_id THEN g.home_team_score
      ELSE g.visitor_team_score END)
      > (CASE WHEN g.home_team_id = s.team_id THEN g.visitor_team_score
      ELSE g.home_team_score END) AS won,
      DATEDIFF(g.game_date, LAG(g.game_date) OVER (ORDER BY g.game_date)) - 1
      AS rest,
      opp.abbreviation AS opponent,
      opp.conference AS conference,
      s.seconds_played, s.pts, s.reb, s.ast,
      s.fgm, s.fga, s.fg3m, s.fg3a, s.ftm, s.fta, s.shot_pts, s.shot_fta
      FROM player_game_stats s
      JOIN game g ON g.id = s.game_id
      JOIN team opp ON opp.id = CASE WHEN g.home_team_id = s.team_id
      THEN g.visitor_team_id ELSE g.home_team_id END
      WHERE s.player_id = :playerId
      AND g.season = :season
      AND g.postseason = FALSE
      AND s.played
      ),
      tagged AS (
      SELECT 'location' AS grp,
      CASE WHEN home THEN 'Home' ELSE 'Away' END AS label,
      CASE WHEN home THEN 1 ELSE 2 END AS sortOrder,
      games.*
      FROM games
      UNION ALL
      SELECT 'result', CASE WHEN won THEN 'Wins' ELSE 'Losses' END,
      CASE WHEN won THEN 1 ELSE 2 END, games.*
      FROM games WHERE won IS NOT NULL
      UNION ALL
      SELECT 'month', MONTHNAME(game_date), (MONTH(game_date) + 2) % 12, games.*
      FROM games
      UNION ALL
      SELECT 'rest',
      CASE WHEN rest = 0 THEN 'Back-to-back' WHEN rest = 1 THEN '1 day'
      WHEN rest = 2 THEN '2 days' ELSE '3+ days' END,
      LEAST(rest, 3), games.*
      FROM games WHERE rest IS NOT NULL
      UNION ALL
      SELECT 'conference', CONCAT('vs ', conference),
      CASE WHEN conference = 'East' THEN 1 ELSE 2 END, games.*
      FROM games WHERE conference IS NOT NULL
      UNION ALL
      SELECT 'opponent', opponent, 0, games.*
      FROM games
      )
      SELECT grp AS splitGroup, label, sortOrder,
      COUNT(*) AS gamesPlayed,
      COALESCE(SUM(won), 0) AS wins,
      COALESCE(SUM(NOT won), 0) AS losses,
      ROUND(AVG(NULLIF(seconds_played, 0)) / 60, 1) AS minutesPerGame,
      ROUND(AVG(pts), 1) AS pointsPerGame,
      ROUND(AVG(reb), 1) AS reboundsPerGame,
      ROUND(AVG(ast), 1) AS assistsPerGame,
      ROUND(100 * SUM(fgm) / NULLIF(SUM(fga), 0), 1) AS fieldGoalPct,
      ROUND(100 * SUM(fg3m) / NULLIF(SUM(fg3a), 0), 1) AS threePointPct,
      ROUND(100 * SUM(ftm) / NULLIF(SUM(fta), 0), 1) AS freeThrowPct,
      ROUND(100 * SUM(shot_pts)
      / NULLIF(2 * (SUM(fga) + 0.44 * SUM(shot_fta)), 0), 1) AS trueShootingPct
      FROM tagged
      GROUP BY grp, label, sortOrder
      ORDER BY FIELD(grp, 'location', 'result', 'month', 'rest', 'conference', 'opponent'),
      sortOrder, label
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

  public VsTeamLine vsTeamCareer(long playerId, long teamId) {
    return jdbc.sql(VS_TEAM_CAREER)
        .param("playerId", playerId)
        .param("teamId", teamId)
        .query(VsTeamLine.class)
        .single();
  }

  public List<VsTeamLine> vsTeamSeasons(long playerId, long teamId) {
    return jdbc.sql(VS_TEAM_SEASONS)
        .param("playerId", playerId)
        .param("teamId", teamId)
        .query(VsTeamLine.class)
        .list();
  }

  public List<VsTeamGame> vsTeamGames(long playerId, long teamId) {
    return jdbc.sql(VS_TEAM_GAMES)
        .param("playerId", playerId)
        .param("teamId", teamId)
        .query(VsTeamGame.class)
        .list();
  }

  public CareerLine careerTotals(long playerId) {
    return jdbc.sql(CAREER_TOTALS)
        .param("playerId", playerId)
        .query(CareerLine.class)
        .single();
  }

  public List<CareerLine> careerSeasons(long playerId) {
    return jdbc.sql(CAREER_SEASONS)
        .param("playerId", playerId)
        .query(CareerLine.class)
        .list();
  }

  public List<SeasonTeam> careerTeams(long playerId) {
    return jdbc.sql(CAREER_TEAMS)
        .param("playerId", playerId)
        .query(SeasonTeam.class)
        .list();
  }

  public List<SplitLine> splits(long playerId, int season) {
    return jdbc.sql(SPLITS)
        .param("playerId", playerId)
        .param("season", season)
        .query(SplitLine.class)
        .list();
  }

}