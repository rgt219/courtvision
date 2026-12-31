package com.courtvision.statsapi.trending;

import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class TrendingService {

    static final int DAYS = 7;
    static final int MIN_RECENT_GAMES = 2;
    static final int MIN_GAMES = 10;

    private final TrendingQueries queries;

    public TrendingService(TrendingQueries queries) {
        this.queries = queries;
    }

    public Trending trending(int season) {
        LocalDate to = queries.lastGameDate(season);
        if (to == null) {
            return new Trending(null, null, List.of());
        }
        LocalDate from = to.minusDays(DAYS - 1);
        return new Trending(from, to,
                queries.players(season, from, to, MIN_RECENT_GAMES, MIN_GAMES));
    }
}
