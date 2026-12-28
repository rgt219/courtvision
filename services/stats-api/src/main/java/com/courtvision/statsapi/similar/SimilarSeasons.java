package com.courtvision.statsapi.similar;

import java.util.List;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class SimilarSeasons {

    public static final int FROM_SEASON = 1979;
    public static final int MIN_GAMES = 10;
    public static final int MIN_MINUTES = 12;
    private final SimilarQueries queries;

    public SimilarSeasons(SimilarQueries queries) {
        this.queries = queries;
    }

    @Cacheable("similar")
    @Transactional(readOnly = true)
    public List<ScoredSeason> all() {
        return calculate();
    }

    @CachePut("similar")
    @Transactional(readOnly = true)
    public List<ScoredSeason> refresh() {
        return calculate();
    }

    private List<ScoredSeason> calculate() {
        return SimilarMath.score(queries.profiles(FROM_SEASON, MIN_GAMES, MIN_MINUTES));
    }
}
