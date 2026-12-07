package com.courtvision.statsapi.impact;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

/**
 * Plain JUnit: ImpactMath has no Spring or database, so these run in
 * milliseconds.
 */
class ImpactMathTest {

    static final double POSS = 98.5433;

    // The 10C game: DEN 115, LAL 108. League = this one game.
    static final LeagueTotals LEAGUE = new LeagueTotals(223, 82, 175, 34, 43, 20, 90, 51, 38, 27, 2 * POSS, 480);
    static final TeamSeason DEN = new TeamSeason(1, 1, 240, 115, 108, 42, 27, POSS);
    static final TeamSeason LAL = new TeamSeason(2, 1, 240, 108, 115, 40, 24, POSS);

    // id, name, team, min, pts, fgm, fga, 3pm, ftm, fta, orb, drb, reb, ast, stl,
    // blk, tov, pf
    static final List<Stint> STINTS = List.of(
            stint(10, "Nikola Jokic", DEN, 36, 30, 11, 20, 2, 6, 7, 3, 10, 13, 10, 2, 1, 4, 2),
            stint(11, "DEN Bench", DEN, 204, 85, 31, 68, 11, 12, 15, 7, 25, 32, 17, 6, 4, 9, 16),
            stint(12, "LeBron James", LAL, 38, 28, 10, 21, 2, 6, 8, 1, 7, 8, 9, 1, 1, 5, 2),
            stint(13, "LAL Bench", LAL, 202, 80, 30, 66, 10, 10, 13, 9, 28, 37, 15, 6, 3, 9, 18));

    Map<Long, PlayerImpact> calculate() {
        return ImpactMath.calculate(LEAGUE, List.of(DEN, LAL), STINTS).stream()
                .collect(Collectors.toMap(PlayerImpact::playerId, Function.identity()));
    }

    @Test
    void per_matchesHandCalculation() {
        Map<Long, PlayerImpact> impact = calculate();

        assertThat(impact.get(10L).per()).isCloseTo(34.4, within(0.05));
        assertThat(impact.get(12L).per()).isCloseTo(21.8, within(0.05));
    }

    @Test
    void per_leagueAverageWeightedByMinutesIsFifteen() {
        List<PlayerImpact> all = ImpactMath.calculate(LEAGUE, List.of(DEN, LAL), STINTS);

        double weighted = all.stream().mapToDouble(p -> p.per() * p.minutes()).sum();
        double minutes = all.stream().mapToDouble(PlayerImpact::minutes).sum();
        assertThat(weighted / minutes).isCloseTo(15.0, within(0.1));
    }

    @Test
    void bpm_teamSumEqualsTeamNetRating() {
        Map<Long, PlayerImpact> impact = calculate();

        double denSum = impact.get(10L).bpm() * 36 / 48 + impact.get(11L).bpm() * 204 / 48;
        assertThat(denSum).isCloseTo(DEN.netRating(), within(0.3));
    }

    @Test
    void dbpm_isBpmMinusObpm() {
        calculate().values().forEach(p -> assertThat(p.dbpm()).isCloseTo(p.bpm() - p.obpm(), within(0.11)));
    }

    @Test
    void emptySeason_returnsNoPlayers() {
        LeagueTotals empty = new LeagueTotals(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);

        assertThat(ImpactMath.calculate(empty, List.of(), List.of())).isEmpty();
    }

    @ParameterizedTest
    @CsvSource({
            "1.0, 0.580", // point guard: the position-1 value
            "5.0, 1.034", // center: the position-5 value
            "3.0, 0.807" // small forward: halfway
    })
    void lerp_interpolatesBetweenPositionOneAndFive(double position, double expected) {
        assertThat(ImpactMath.lerp(0.580, 1.034, position)).isCloseTo(expected, within(0.001));
    }

    @Test
    void blend_pullsSmallSamplesTowardThePrior() {
        assertThat(ImpactMath.blend(1.0, 0, 3.0)).isEqualTo(3.0); // no minutes: all prior
        assertThat(ImpactMath.blend(1.0, 50, 3.0)).isEqualTo(2.0); // 50 minutes: half and half
        assertThat(ImpactMath.blend(1.0, 2000, 3.0)).isCloseTo(1.05, within(0.01));
    }

    private static Stint stint(long id, String name, TeamSeason team, double min, double pts, double fgm,
            double fga, double fg3m, double ftm, double fta, double oreb, double dreb,
            double reb, double ast, double stl, double blk, double tov, double pf) {
        boolean den = team == DEN;
        // tm: minutes, pts, fga, fta, ast, reb, stl, blk, pf, poss (his games = the one
        // game)
        return new Stint(id, name, team.teamId(), den ? "DEN" : "LAL", 1, min,
                pts, fgm, fga, fg3m, ftm, fta, oreb, dreb, reb, ast, stl, blk, tov, pf,
                240, team.pts(), den ? 88 : 87, den ? 22 : 21, team.ast(), 45,
                den ? 8 : 7, den ? 5 : 4, den ? 18 : 20, POSS);
    }
}