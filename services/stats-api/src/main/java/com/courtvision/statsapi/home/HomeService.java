package com.courtvision.statsapi.home;

import com.courtvision.statsapi.game.Game;
import com.courtvision.statsapi.game.GameRepository;
import com.courtvision.statsapi.game.GameResponse;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class HomeService {
    private static final DateTimeFormatter DAY = DateTimeFormatter.ofPattern("MMM d", Locale.US);
    private final GameRepository games;
    private final HomeQueries queries;
    private final SpotlightService spotlights;

    public HomeService(GameRepository games, HomeQueries queries, SpotlightService spotlights) {
        this.games = games;
        this.queries = queries;
        this.spotlights = spotlights;
    }

    public HomeResponse home(int season, LocalDate today) {
        Map<Long, TeamRecord> records = queries.records(season);

        GameNight previous = games.latestFinalDate(today.minusDays(1))
                .map(date -> night(date, records))
                .orElse(null);

        GameNight current = night(today, records);

        GameNight next = games.nextGameDate(today)
                .map(date -> night(date, records))
                .orElse(null);

        return new HomeResponse(today, previous, current, next,
                spotlights.spotlights(season), facts(season));
    }

    private GameNight night(LocalDate date, Map<Long, TeamRecord> records) {
        List<HomeGame> list = games.findByGameDateOrderByIdAsc(date).stream()
                .map(game -> withRecords(game, records))
                .toList();
        return new GameNight(date, list);
    }

    private static HomeGame withRecords(Game game, Map<Long, TeamRecord> records) {
        TeamRecord home = records.getOrDefault(game.getHomeTeam().getId(), TeamRecord.NONE);
        TeamRecord visitor = records.getOrDefault(game.getVisitorTeam().getId(), TeamRecord.NONE);
        return new HomeGame(GameResponse.from(game), home, visitor);
    }

    List<String> facts(int season) {
        List<String> facts = new ArrayList<>();

        queries.gameHigh("pts", season).ifPresent(high -> facts.add(
                "%s scored %d against %s on %s, the most in a game this season."
                        .formatted(high.player(), high.value(), high.opponent(),
                                DAY.format(high.date()))));

        queries.biggestWin(season).ifPresent(win -> facts.add(
                "%s beat %s by %d on %s, the biggest win of the season."
                        .formatted(win.winner(), win.loser(), win.margin(),
                                DAY.format(win.date()))));

        List<HomeQueries.PlayerCount> triples = queries.tripleDoubles(season);
        if (!triples.isEmpty()) {
            HomeQueries.PlayerCount top = triples.get(0);
            boolean tied = triples.size() > 1 && triples.get(1).total() == top.total();
            facts.add(tied
                    ? "%s is tied for the league lead with %d triple-doubles."
                            .formatted(top.player(), top.total())
                    : "%s has %d triple-doubles, the most in the league."
                            .formatted(top.player(), top.total()));
        }
        queries.gameHigh("fg3m", season).ifPresent(high -> facts.add(
                "%s made %d threes against %s on %s. Nobody has made more in a game this season."
                        .formatted(high.player(), high.value(), high.opponent(),
                                DAY.format(high.date()))));
        return facts;
    }
}