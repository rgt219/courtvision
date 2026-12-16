package com.courtvision.statsapi.home;

import com.courtvision.statsapi.impact.ImpactMetric;
import com.courtvision.statsapi.impact.ImpactService;
import com.courtvision.statsapi.impact.PlayerImpact;
import com.courtvision.statsapi.leaders.Qualifiers;
import com.courtvision.statsapi.leaders.SeasonQualifiers;
import com.courtvision.statsapi.player.Player;
import com.courtvision.statsapi.player.PlayerRepository;
import com.courtvision.statsapi.stats.LeaderRow;
import com.courtvision.statsapi.stats.LeaderStat;
import com.courtvision.statsapi.stats.SeasonAverages;
import com.courtvision.statsapi.stats.StatsService;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Picks the carousel's three players: the scorer, the all-rounder, the rim
 * protector.
 */
@Service
@Transactional(readOnly = true)
public class SpotlightService {
    private final StatsService stats;
    private final ImpactService impact;
    private final PlayerRepository players;
    /** The same minimums the leaders pages use, so the two never disagree. */
    private final SeasonQualifiers qualifiers;

    public SpotlightService(StatsService stats, ImpactService impact, PlayerRepository players,
            SeasonQualifiers qualifiers) {
        this.stats = stats;
        this.impact = impact;
        this.players = players;
        this.qualifiers = qualifiers;
    }

    public List<Spotlight> spotlights(int season) {
        Qualifiers min = qualifiers.forSeason(season);
        Set<Long> shown = new HashSet<>();
        List<Spotlight> slides = new ArrayList<>();
        scorer(season, min, shown).ifPresent(slides::add);
        allRounder(season, min, shown).ifPresent(slides::add);
        rimProtector(season, min, shown).ifPresent(slides::add);
        return slides;
    }

    private Optional<Spotlight> scorer(int season, Qualifiers min, Set<Long> shown) {
        List<LeaderRow> rows = stats.leaders(LeaderStat.PTS, season, min.minGames(), 5);
        return firstNew(rows, shown).map(row -> {
            SeasonAverages avg = stats.seasonAverages(row.playerId(), season);
            List<SpotStat> big = List.of(
                    stat("POINTS", row.statValue()),
                    stat("ASSISTS", avg.assistsPerGame()),
                    lead(rows, row));
            String note = note(rows, row, "points");
            return slide("SCORING LEADER", row, big, note);
        });
    }

    private Optional<Spotlight> rimProtector(int season, Qualifiers min, Set<Long> shown) {
        List<LeaderRow> rows = stats.leaders(LeaderStat.BLK, season, min.minGames(), 5);
        return firstNew(rows, shown).map(row -> {
            SeasonAverages avg = stats.seasonAverages(row.playerId(), season);
            List<SpotStat> big = List.of(
                    stat("BLOCKS", row.statValue()),
                    stat("REBOUNDS", avg.reboundsPerGame()),
                    lead(rows, row));
            String note = note(rows, row, "blocks");
            return slide("RIM PROTECTOR", row, big, note);
        });
    }

    private Optional<Spotlight> allRounder(int season, Qualifiers min, Set<Long> shown) {
        List<PlayerImpact> rows =
                impact.leaders(ImpactMetric.VORP, season, min.minMinutes(), 5);
        for (int i = 0; i < rows.size(); i++) {
            PlayerImpact row = rows.get(i);
            if (shown.add(row.playerId())) {
                SeasonAverages avg = stats.seasonAverages(row.playerId(), season);
                List<SpotStat> big = List.of(
                        stat("REBOUNDS", avg.reboundsPerGame()),
                        stat("ASSISTS", avg.assistsPerGame()),
                        stat("VORP", row.vorp()));
                String note = ordinal(i + 1) + " in VORP: value over a replacement-level player.";
                return Optional.of(new Spotlight("DOING EVERYTHING", row.playerId(),
                        row.player(), row.team(), position(row.playerId()), big, note));
            }
        }
        return Optional.empty();
    }

    /**
     * The best-ranked row whose player isn't on an earlier slide. Marks him as
     * shown.
     */
    private Optional<LeaderRow> firstNew(List<LeaderRow> rows, Set<Long> shown) {
        for (LeaderRow row : rows) {
            if (row.statValue() != null && shown.add(row.playerId())) {
                return Optional.of(row);
            }
        }
        return Optional.empty();
    }

    private Spotlight slide(String tag, LeaderRow row, List<SpotStat> big, String note) {
        return new Spotlight(tag, row.playerId(), row.playerName(), row.team(),
                position(row.playerId()), big, note);
    }

    static Optional<LeaderRow> runnerUp(List<LeaderRow> rows, LeaderRow row) {
        return rows.stream()
                .filter(other -> other.playerId() != row.playerId())
                .filter(other -> other.statValue() != null)
                .findFirst();
    }

    /** How far ahead a sole leader is; 0 for anyone else, or a tie. */
    static double gap(List<LeaderRow> rows, LeaderRow row) {
        if (row.standing() != 1) {
            return 0;
        }
        return runnerUp(rows, row)
                .map(next -> round1(row.statValue() - next.statValue()))
                .orElse(0.0);
    }

    /**
     * The leader's margin over #2, or the player's rank when he isn't alone at the
     * top.
     */
    static SpotStat lead(List<LeaderRow> rows, LeaderRow row) {
        double gap = gap(rows, row);
        if (gap > 0) {
            return new SpotStat("LEAD OVER #2", gap, 1, true);
        }
        return new SpotStat("LEAGUE RANK", row.standing(), 0, false);
    }

    static String note(List<LeaderRow> rows, LeaderRow row, String noun) {
        double gap = gap(rows, row);
        if (gap > 0) {
            String next = runnerUp(rows, row).orElseThrow().playerName();
            return String.format(Locale.US, "Leads %s by %.1f %s a game.", next, gap, noun);
        }
        if (row.standing() == 1) {
            return "Tied for the league lead in " + noun + ".";
        }
        return ordinal(row.standing()) + " in the league in " + noun + ".";
    }

    static String ordinal(long n) {
        long lastTwo = n % 100;
        if (lastTwo >= 11 && lastTwo <= 13) {
            return n + "th";
        }
        return n + switch ((int) (n % 10)) {
            case 1 -> "st";
            case 2 -> "nd";
            case 3 -> "rd";
            default -> "th";
        };
    }

    private String position(long playerId) {
        return players.findById(playerId).map(Player::getPosition).orElse(null);
    }

    private static SpotStat stat(String label, Double value) {
        return new SpotStat(label, value == null ? 0 : round1(value), 1, false);
    }

    private static double round1(double value) {
        return Math.round(value * 10) / 10.0;
    }
}