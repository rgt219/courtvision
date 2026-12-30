-- Play-by-play, shots and win probability for each game (Phase 3B T5a).
-- A game's rows are replaced together: a reload never leaves a mix of old and new.

CREATE TABLE play (
    id               BIGINT       NOT NULL AUTO_INCREMENT,
    game_id          BIGINT       NOT NULL,
    seq              INT          NOT NULL,   -- balldontlie's order: 1, 2, 3...
    period           TINYINT      NOT NULL,   -- 1 to 4, then 5 for the first overtime
    clock            VARCHAR(10),             -- time left in the period, as given
    elapsed_seconds  INT,                     -- seconds since tip-off, worked out at import
    team_id          BIGINT,                  -- NULL for plays with no team
    type             VARCHAR(80),
    text             VARCHAR(500),
    home_score       SMALLINT,
    visitor_score    SMALLINT,
    scoring_play     BOOLEAN      NOT NULL DEFAULT FALSE,
    shooting_play    BOOLEAN      NOT NULL DEFAULT FALSE,
    score_value      TINYINT,
    PRIMARY KEY (id),
    CONSTRAINT uq_play_game_seq UNIQUE (game_id, seq),
    CONSTRAINT fk_play_game FOREIGN KEY (game_id) REFERENCES game (id),
    CONSTRAINT fk_play_team FOREIGN KEY (team_id) REFERENCES team (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE TABLE shot (
    id               BIGINT       NOT NULL AUTO_INCREMENT,
    game_id          BIGINT       NOT NULL,
    external_id      BIGINT       NOT NULL,   -- balldontlie's shot id
    player_id        BIGINT,                  -- NULL if the player isn't in our database
    team_id          BIGINT,
    period           TINYINT      NOT NULL,
    clock            VARCHAR(10),
    elapsed_seconds  INT,
    made             BOOLEAN      NOT NULL,
    shot_value       TINYINT      NOT NULL,   -- 2 or 3
    shot_type        VARCHAR(80),
    distance_ft      DECIMAL(4, 1),
    x_ft             DECIMAL(5, 2),           -- feet across the court; the basket is at 25
    y_ft             DECIMAL(5, 2),           -- feet from the baseline; the basket is at 0
    zone_basic       VARCHAR(40),
    zone_area        VARCHAR(40),
    zone_range       VARCHAR(40),
    PRIMARY KEY (id),
    CONSTRAINT uq_shot_external_id UNIQUE (external_id),
    CONSTRAINT fk_shot_game   FOREIGN KEY (game_id)   REFERENCES game (id),
    CONSTRAINT fk_shot_player FOREIGN KEY (player_id) REFERENCES player (id),
    CONSTRAINT fk_shot_team   FOREIGN KEY (team_id)   REFERENCES team (id),
    INDEX ix_shot_game (game_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE TABLE win_probability (
    id                    BIGINT        NOT NULL AUTO_INCREMENT,
    game_id               BIGINT        NOT NULL,
    seq                   INT           NOT NULL,   -- position in balldontlie's list
    period                TINYINT,                  -- NULL for points with no play
    clock                 VARCHAR(10),
    elapsed_seconds       INT,
    home_score            SMALLINT,
    visitor_score         SMALLINT,
    home_win_probability  DECIMAL(5, 4) NOT NULL,   -- 0 to 1
    tie_probability       DECIMAL(5, 4),
    PRIMARY KEY (id),
    CONSTRAINT uq_win_probability_game_seq UNIQUE (game_id, seq),
    CONSTRAINT fk_win_probability_game FOREIGN KEY (game_id) REFERENCES game (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- One row per game whose details have been loaded, with what was found
CREATE TABLE game_details (
    game_id          BIGINT    NOT NULL,
    loaded_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    plays            INT       NOT NULL,
    shots            INT       NOT NULL,
    win_points       INT       NOT NULL,
    PRIMARY KEY (game_id),
    CONSTRAINT fk_game_details_game FOREIGN KEY (game_id) REFERENCES game (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
