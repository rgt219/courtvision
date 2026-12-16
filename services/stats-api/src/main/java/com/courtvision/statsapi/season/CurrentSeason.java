package com.courtvision.statsapi.season;

import com.courtvision.statsapi.game.GameRepository;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import org.springframework.stereotype.Service;

@Service
public class CurrentSeason {
    private static final ZoneId EASTERN = ZoneId.of("America/New_York");
    private final GameRepository games;
    private final Clock clock;
    private volatile int cached;
    private volatile Instant checkedAt = Instant.MIN;

    public CurrentSeason(GameRepository games, Clock clock) {
        this.games = games;
        this.clock = clock;
    }

    public int get() {
        Instant now = clock.instant();
        if (checkedAt.isBefore(now.minus(10, ChronoUnit.MINUTES))) {
            LocalDate today = LocalDate.ofInstant(now, EASTERN);
            cached = games.seasonOn(today).map(Short::intValue).orElse(Seasons.CURRENT);
            checkedAt = now;
        }
        return cached;
    }

    /** The season asked for, or the current one when none was given. */
    public int or(Integer requested) {
        return requested != null ? requested : get();
    }
}