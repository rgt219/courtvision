package com.courtvision.statsapi.impact;

import com.courtvision.statsapi.stats.Eras;
import java.util.List;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.CachePut;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class ImpactSeasons {

    private final ImpactQueries queries;

    public ImpactSeasons(ImpactQueries queries) {
        this.queries = queries;
    }

    @Cacheable("impact")
    @Transactional(readOnly = true)
    public List<PlayerImpact> forSeason(int season) {
        return calculate(season);
    }

    @CachePut("impact")
    @Transactional(readOnly = true)
    public List<PlayerImpact> refresh(int season) {
        return calculate(season);
    }

    private List<PlayerImpact> calculate(int season) {
        if (season < Eras.TURNOVERS) {
            return List.of();
        }
        return ImpactMath.calculate(
                queries.leagueTotals(season),
                queries.teamSeasons(season),
                queries.stints(season));
    }

}
