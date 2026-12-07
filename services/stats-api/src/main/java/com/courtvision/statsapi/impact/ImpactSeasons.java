package com.courtvision.statsapi.impact;

import java.util.List;
import org.springframework.cache.annotation.Cacheable;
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
        return ImpactMath.calculate(queries.leagueTotals(season), queries.teamSeasons(season), queries.stints(season));
    }
}
