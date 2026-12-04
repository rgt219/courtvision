package com.courtvision.statsapi.ingestion.balldontlie;

public record StatDto(
        int id,
        String min,
        Integer fgm, Integer fga, Integer fg3m, Integer fg3a, Integer ftm, Integer fta,
        Integer oreb, Integer dreb, Integer reb, Integer ast, Integer stl, Integer blk,
        Integer turnover, Integer pf, Integer pts,
        IdRef player, IdRef team, IdRef game) {

    public record IdRef(int id) {

    }
}
