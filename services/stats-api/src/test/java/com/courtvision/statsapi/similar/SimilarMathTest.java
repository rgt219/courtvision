package com.courtvision.statsapi.similar;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.Test;

class SimilarMathTest {

    /** A season whose eight stats (minutes, points, … TS%) are all `value`. */
    static SeasonProfile profile(long playerId, int season, double value) {
        return new SeasonProfile(playerId, "Player " + playerId, season, "DEN", 60,
                value, value, value, value, value, value, value, value);
    }

    /** A season with chosen z-scores; the rest of its numbers don't matter here. */
    static ScoredSeason scored(long playerId, int season, Double... zScores) {
        return new ScoredSeason(profile(playerId, season, 0), Arrays.asList(zScores));
    }

    static final Double[] AVERAGE = { 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0 };

    static Double[] average(int stat, double z) {
        Double[] zScores = AVERAGE.clone();
        zScores[stat] = z;
        return zScores;
    }

    @Test
    void score_theSameRankInDifferentEras_getsTheSameZScores() {
        // 1985's numbers are half of 2025's: each season is compared with itself
        List<ScoredSeason> scored = SimilarMath.score(List.of(
                profile(1, 1985, 10), profile(2, 1985, 20), profile(3, 1985, 30),
                profile(4, 2025, 20), profile(5, 2025, 40), profile(6, 2025, 60)));

        assertThat(scored.get(1).zScores()).containsOnly(0.0);
        assertThat(scored.get(2).zScores().getFirst())
                .isCloseTo(scored.get(5).zScores().getFirst(), within(1e-9))
                .isCloseTo(1.2247, within(1e-4));
        assertThat(scored).extracting(s -> s.profile().playerId())
                .containsExactly(1L, 2L, 3L, 4L, 5L, 6L);
    }

    @Test
    void score_aStatEveryoneShares_isZero_notADivisionByZero() {
        List<ScoredSeason> scored = SimilarMath.score(List.of(
                profile(1, 1985, 7), profile(2, 1985, 7)));

        assertThat(scored.getFirst().zScores()).hasSize(8).containsOnly(0.0);
    }

    @Test
    void distance_isTheStraightLineBetweenZScores() {
        ScoredSeason a = scored(1, 2025, AVERAGE);
        ScoredSeason b = scored(2, 2025, 3.0, 4.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0);

        assertThat(SimilarMath.distance(a, b)).isEqualTo(5.0);
    }

    @Test
    void similarity_is100ForTheSameNumbers_and0ForARandomPairOrWorse() {
        // eight stats: a typical distance of √16 = 4
        assertThat(SimilarMath.similarity(0)).isEqualTo(100);
        assertThat(SimilarMath.similarity(1)).isEqualTo(75);
        assertThat(SimilarMath.similarity(4)).isZero();
        assertThat(SimilarMath.similarity(9)).isZero();
    }

    @Test
    void nearest_leavesOutHimself_keepsOneSeasonPerPlayer_closestFirst() {
        ScoredSeason target = scored(1, 2025, AVERAGE);
        List<ScoredSeason> seasons = List.of(
                target,
                scored(1, 2024, average(0, 0.1)), // his own other season
                scored(2, 2010, average(0, 1.0)),
                scored(2, 2011, average(0, 0.5)), // player 2's closer season
                scored(3, 1990, average(1, 2.0)),
                scored(4, 1985, average(2, 3.0)));

        List<SimilarSeason> nearest = SimilarMath.nearest(target, seasons, 2);

        assertThat(nearest).extracting(m -> m.profile().playerId())
                .containsExactly(2L, 3L);
        assertThat(nearest).extracting(m -> m.profile().season())
                .containsExactly(2011, 1990);
        assertThat(nearest).extracting(SimilarSeason::similarity).containsExactly(88, 50);
    }
}
