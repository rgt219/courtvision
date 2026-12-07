package com.courtvision.statsapi.impact;

import static java.util.stream.Collectors.groupingBy;
import static java.util.stream.Collectors.toMap;

import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.ObjDoubleConsumer;
import java.util.function.ToDoubleFunction;
import java.util.stream.Collectors;

/**
 * PER (exact Basketball Reference formula) and BPM 2.0 / OBPM / DBPM / VORP
 * (approximation of
 * Basketball Reference's method; see the 10D guide for what is approximated).
 * Pure math: no Spring, no database, so it is unit-tested with plain JUnit.
 */
final class ImpactMath {

    static final double LEAGUE_AVERAGE_PER = 15.0;
    static final double REPLACEMENT_LEVEL = -2.0;
    static final double SEASON_GAMES = 82.0;
    static final double PRIOR_MINUTES = 50.0;
    static final double DEFAULT_POSITION = 3.0;
    static final double DEFAULT_ROLE = 4.0;

    /** A coefficient that changes linearly from position (or role) 1 to 5. */
    record Coef(double one, double five) {
        double at(double x) {
            return lerp(one, five, x);
        }
    }

    /** One BPM-style regression: per-100 coefficients plus the two constants. */
    record Weights(Coef pts, Coef fg3m, Coef ast, Coef tov, Coef oreb, Coef dreb, Coef stl, Coef blk,
            Coef pf, Coef fga, Coef fta, double pointGuardConstant, double creatorConstant) {
    }

    static final Weights BPM = new Weights(
            c(0.860, 0.860), c(0.389, 0.389), c(0.580, 1.034), c(-0.964, -0.964),
            c(0.613, 0.181), c(0.116, 0.181), c(1.369, 1.008), c(1.327, 0.703),
            c(-0.367, -0.367), c(-0.560, -0.780), c(-0.246, -0.343), -0.818, -2.774);

    static final Weights OBPM = new Weights(
            c(0.605, 0.605), c(0.477, 0.477), c(0.476, 0.476), c(-0.579, -0.882),
            c(0.606, 0.422), c(-0.112, 0.103), c(0.177, 0.294), c(0.725, 0.097),
            c(-0.439, -0.439), c(-0.330, -0.472), c(-0.145, -0.208), -1.698, -0.860);

    /** Mutable working row: one stint plus everything derived from it. */
    static final class Work {
        final Stint stint;
        final TeamSeason team;
        double perPoints;
        double position;
        double role;
        double rawBpm;
        double rawObpm;
        double bpm;
        double obpm;

        Work(Stint stint, TeamSeason team) {
            this.stint = stint;
            this.team = team;
        }

        /** Share of the team's whole season he was on the floor (0 to 1). */
        double seasonShare() {
            return stint.minutes() / (team.minutes() / 5);
        }
    }

    private ImpactMath() {
    }

    static List<PlayerImpact> calculate(LeagueTotals league, List<TeamSeason> teams, List<Stint> stints) {
        if (league.isEmpty() || stints.isEmpty()) {
            return List.of();
        }
        Map<Long, TeamSeason> teamById = teams.stream().collect(toMap(TeamSeason::teamId, t -> t));
        List<Work> rows = stints.stream().map(s -> new Work(s, teamById.get(s.teamId()))).toList();
        Map<Long, List<Work>> rosters = rows.stream().collect(groupingBy(w -> w.stint.teamId()));

        // PER: pace-adjusted points for every stint, then the league average that
        // scales PER to 15
        for (Work w : rows) {
            w.perPoints = perPoints(w.stint, w.team, league) * league.pace() / w.team.pace();
        }
        double leagueAdjustedPer = sum(rows, w -> w.perPoints) / sum(rows, w -> w.stint.minutes());

        // BPM step 1: position and offensive role, centred on 3.0 within each team
        for (Work w : rows) {
            w.position = blend(rawPosition(w.stint), w.stint.minutes(), DEFAULT_POSITION);
            w.role = blend(rawRole(w.stint), w.stint.minutes(), DEFAULT_ROLE);
        }
        for (List<Work> roster : rosters.values()) {
            centerOnThree(roster, w -> w.position, (w, v) -> w.position = v);
            centerOnThree(roster, w -> w.role, (w, v) -> w.role = v);
        }

        // BPM step 2: raw values from the regression, then one constant per team
        for (Work w : rows) {
            w.rawBpm = rawBox(BPM, w);
            w.rawObpm = rawBox(OBPM, w);
        }
        for (List<Work> roster : rosters.values()) {
            TeamSeason team = roster.getFirst().team;
            double bpmShift = teamConstant(roster, w -> w.rawBpm, team.netRating());
            double obpmShift = teamConstant(roster, w -> w.rawObpm, team.offRating() - league.offRating());
            for (Work w : roster) {
                w.bpm = w.rawBpm + bpmShift;
                w.obpm = w.rawObpm + obpmShift;
            }
        }

        // One result per player, combining stints (traded players) weighted by minutes
        Map<Long, List<Work>> byPlayer = rows.stream()
                .collect(groupingBy(w -> w.stint.playerId(), LinkedHashMap::new, Collectors.toList()));
        return byPlayer.values().stream()
                .map(stintsOfPlayer -> combine(stintsOfPlayer, leagueAdjustedPer))
                .toList();
    }

    /**
     * Hollinger's PER numerator for one stint (before dividing by minutes), from
     * the BBRef glossary.
     */
    static double perPoints(Stint s, TeamSeason team, LeagueTotals lg) {
        double factor = 2.0 / 3 - (0.5 * (lg.ast() / lg.fgm())) / (2 * (lg.fgm() / lg.ftm()));
        double vop = lg.pts() / (lg.fga() - lg.oreb() + lg.tov() + 0.44 * lg.fta());
        double drbPct = (lg.reb() - lg.oreb()) / lg.reb();
        double teamAstRatio = team.ast() / team.fgm();

        return s.fg3m()
                + 2.0 / 3 * s.ast()
                + (2 - factor * teamAstRatio) * s.fgm()
                + 0.5 * s.ftm() * (1 + (1 - teamAstRatio) + 2.0 / 3 * teamAstRatio)
                - vop * s.tov()
                - vop * drbPct * (s.fga() - s.fgm())
                - vop * 0.44 * (0.44 + 0.56 * drbPct) * (s.fta() - s.ftm())
                + vop * (1 - drbPct) * (s.reb() - s.oreb())
                + vop * drbPct * s.oreb()
                + vop * s.stl()
                + vop * drbPct * s.blk()
                - s.pf() * (lg.ftm() / lg.pf() - 0.44 * (lg.fta() / lg.pf()) * vop);
    }

    /** BPM 2.0 position estimate: 1 = point guard, 5 = center. */
    static double rawPosition(Stint s) {
        return 2.130
                + 8.668 * onCourtShare(s.reb(), s.tmReb(), s)
                - 2.486 * onCourtShare(s.stl(), s.tmStl(), s)
                + 0.992 * onCourtShare(s.pf(), s.tmPf(), s)
                - 3.536 * onCourtShare(s.ast(), s.tmAst(), s)
                + 1.667 * onCourtShare(s.blk(), s.tmBlk(), s);
    }

    /** BPM 2.0 offensive role estimate: 1 = creator, 5 = receiver. */
    static double rawRole(Stint s) {
        double threshold = s.tmPts() / (s.tmFga() + 0.44 * s.tmFta()) - 0.33;
        double playerThresholdPoints = s.pts() - threshold * (s.fga() + 0.44 * s.fta());
        double teamThresholdPoints = s.tmPts() - threshold * (s.tmFga() + 0.44 * s.tmFta());
        return 6.00
                - 6.642 * onCourtShare(s.ast(), s.tmAst(), s)
                - 8.544 * onCourtShare(playerThresholdPoints, teamThresholdPoints, s);
    }

    /** His count ÷ the team's count while he was on the floor. */
    static double onCourtShare(double his, double team, Stint s) {
        double available = team * s.floorShare();
        return available == 0 ? 0 : his / available;
    }

    /** Small samples lean toward a default: add 50 minutes at the default value. */
    static double blend(double estimate, double minutes, double prior) {
        return (estimate * minutes + prior * PRIOR_MINUTES) / (minutes + PRIOR_MINUTES);
    }

    /**
     * Clamp to 1..5 and shift the team until its minutes-weighted average is 3.0.
     */
    static void centerOnThree(List<Work> roster, ToDoubleFunction<Work> get, ObjDoubleConsumer<Work> set) {
        for (int pass = 0; pass < 50; pass++) {
            roster.forEach(w -> set.accept(w, Math.clamp(get.applyAsDouble(w), 1.0, 5.0)));
            double average = sum(roster, w -> get.applyAsDouble(w) * w.stint.minutes())
                    / sum(roster, w -> w.stint.minutes());
            double shift = 3.0 - average;
            if (Math.abs(shift) < 1e-6) {
                return;
            }
            roster.forEach(w -> set.accept(w, get.applyAsDouble(w) + shift));
        }
    }

    /**
     * The regression: coefficients × per-100-possession stats, plus the position
     * and role constants.
     */
    static double rawBox(Weights k, Work w) {
        Stint s = w.stint;
        double perHundred = 100 / (s.poss() * s.floorShare());
        double pos = w.position;
        double role = w.role;
        return perHundred * (k.pts().at(pos) * s.pts()
                + k.fg3m().at(pos) * s.fg3m()
                + k.ast().at(pos) * s.ast()
                + k.tov().at(pos) * s.tov()
                + k.oreb().at(pos) * s.oreb()
                + k.dreb().at(pos) * s.dreb()
                + k.stl().at(pos) * s.stl()
                + k.blk().at(pos) * s.blk()
                + k.pf().at(pos) * s.pf()
                + k.fga().at(role) * s.fga()
                + k.fta().at(role) * s.fta())
                + (pos < 3 ? k.pointGuardConstant() * (3 - pos) / 2 : 0)
                + k.creatorConstant() * (3 - role) / 2;
    }

    /**
     * The shift that makes the team's minutes-weighted sum of player values equal
     * its rating.
     */
    static double teamConstant(List<Work> roster, ToDoubleFunction<Work> raw, double teamRating) {
        double shares = sum(roster, Work::seasonShare);
        double weighted = sum(roster, w -> raw.applyAsDouble(w) * w.seasonShare());
        return (teamRating - weighted) / shares;
    }

    static PlayerImpact combine(List<Work> stints, double leagueAdjustedPer) {
        Stint first = stints.getFirst().stint;
        double minutes = sum(stints, w -> w.stint.minutes());
        double per = sum(stints, w -> w.perPoints) / minutes * LEAGUE_AVERAGE_PER / leagueAdjustedPer;
        double bpm = sum(stints, w -> w.bpm * w.stint.minutes()) / minutes;
        double obpm = sum(stints, w -> w.obpm * w.stint.minutes()) / minutes;
        double vorp = sum(stints, w -> (w.bpm - REPLACEMENT_LEVEL) * w.seasonShare() * w.team.games() / SEASON_GAMES);
        String teams = stints.stream()
                .sorted(Comparator.comparingDouble((Work w) -> w.stint.minutes()).reversed())
                .map(w -> w.stint.team())
                .collect(Collectors.joining("/"));
        long games = stints.stream().mapToLong(w -> w.stint.games()).sum();
        return new PlayerImpact(first.playerId(), first.player(), teams, games, round(minutes, 0),
                round(per, 1), round(obpm, 1), round(bpm - obpm, 1), round(bpm, 1), round(vorp, 1));
    }

    static double lerp(double atOne, double atFive, double x) {
        return atOne + (atFive - atOne) * (x - 1) / 4;
    }

    private static Coef c(double one, double five) {
        return new Coef(one, five);
    }

    private static double sum(List<Work> rows, ToDoubleFunction<Work> f) {
        return rows.stream().mapToDouble(f).sum();
    }

    private static double round(double value, int places) {
        double scale = Math.pow(10, places);
        return Math.round(value * scale) / scale;
    }
}