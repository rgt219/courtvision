-- Box scores before 1979-80 often have no minutes (stored as 0) and some stats missing
-- (NULL). Three computed columns let every query handle that the same way (Phase 3B T8a):
--   played    a game he played: minutes, or any stat at all (a real "did not play" line
--             has neither)
--   shot_pts  his points, but only from games whose shots were recorded
--   shot_fta  his free-throw attempts, the same way
-- True shooting divides points by shots, so it uses the shot_ columns: points from a game
-- with no shots recorded would make it look better than it was.
-- VIRTUAL: worked out when read, never stored, so adding them is instant on a big table.
ALTER TABLE player_game_stats
    ADD COLUMN played BOOLEAN AS (
        COALESCE(seconds_played, 0) > 0
        OR COALESCE(pts, 0) + COALESCE(reb, 0) + COALESCE(ast, 0)
           + COALESCE(fga, 0) + COALESCE(fta, 0) + COALESCE(pf, 0) > 0
    ) VIRTUAL,
    ADD COLUMN shot_pts SMALLINT AS (CASE WHEN fga IS NOT NULL THEN pts END) VIRTUAL,
    ADD COLUMN shot_fta SMALLINT AS (CASE WHEN fga IS NOT NULL THEN fta END) VIRTUAL;
