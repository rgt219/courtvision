package com.courtvision.statsapi.seasoncheck;

import com.courtvision.statsapi.alerts.ErrorSummary;
import com.courtvision.statsapi.leaders.LeaderBoardService;
import com.courtvision.statsapi.leaders.LeaderColumn;
import com.courtvision.statsapi.leaders.SeasonQualifiers;
import com.courtvision.statsapi.stats.LeaderStat;
import com.courtvision.statsapi.stats.StatsService;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Component;

@Component
public class SeasonCheck {

    private static final Logger log = LoggerFactory.getLogger(SeasonCheck.class);

    private final SeasonCheckQueries queries;
    private final SeasonQualifiers qualifiers;
    private final LeaderBoardService leaderBoard;
    private final StatsService stats;

    public SeasonCheck(SeasonCheckQueries queries, SeasonQualifiers qualifiers,
            LeaderBoardService leaderBoard, StatsService stats) {
        this.queries = queries;
        this.qualifiers = qualifiers;
        this.leaderBoard = leaderBoard;
        this.stats = stats;
    }

    public SeasonCheckResult runAll() {
        Instant started = Instant.now();
        List<Integer> seasons = queries.seasons();
        List<SeasonFailure> failures = new ArrayList<>();
        for (int season : seasons) {
            List<SeasonFailure> found = check(season);
            found.forEach(failure -> log.warn("Season check: {} {} failed: {}",
                    failure.season(), failure.page(), failure.error()));
            failures.addAll(found);
        }
        long seconds = Duration.between(started, Instant.now()).toSeconds();
        return new SeasonCheckResult(seasons.size(), failures, seconds);
    }

    List<SeasonFailure> check(int season) {
        List<SeasonFailure> failures = new ArrayList<>();
        int minGames;
        try {
            minGames = qualifiers.forSeason(season).minGames();
        } catch (RuntimeException e) {
            failures.add(new SeasonFailure(season, "minimums", ErrorSummary.of(e)));
            return failures;
        }
        attempt(failures, season, "leaders table", () -> leaderBoard.table(
                season, minGames, LeaderColumn.PTS, Sort.Direction.DESC, null, 0, 25));
        for (LeaderStat stat : LeaderStat.values()) {
            attempt(failures, season, "leaders " + stat,
                    () -> stats.leaders(stat, season, minGames, 10));
        }
        attempt(failures, season, "team ratings", () -> stats.teamRatings(season));
        return failures;
    }

    private static void attempt(List<SeasonFailure> failures, int season, String page,
            Runnable load) {
        try {
            load.run();
        } catch (RuntimeException e) {
            failures.add(new SeasonFailure(season, page, ErrorSummary.of(e)));
        }
    }
}
