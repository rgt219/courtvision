CREATE TABLE team_game_stats (
    game_id BIGINT NOT NULL,
    team_id BIGINT NOT NULL,
    points_paint SMALLINT,
    points_fast_break SMALLINT,
    points_off_turnovers SMALLINT,
    points_second_chance SMALLINT,
    PRIMARY KEY (game_id, team_id),
    CONSTRAINT fk_team_game_stats_game FOREIGN KEY (game_id) REFERENCES game (id),
    CONSTRAINT fk_team_game_stats_team FOREIGN KEY (team_id) REFERENCES team (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;