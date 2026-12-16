package com.courtvision.statsapi.leaders;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class QualifiersTest {

    @Test
    void forTeamGames_startsLow_andReachesTheFullMinimumsAround29Games() {
        assertThat(Qualifiers.forTeamGames(0)).isEqualTo(new Qualifiers(1, 50));
        assertThat(Qualifiers.forTeamGames(5)).isEqualTo(new Qualifiers(3, 86));
        assertThat(Qualifiers.forTeamGames(14.5)).isEqualTo(new Qualifiers(10, 250));
        assertThat(Qualifiers.forTeamGames(29)).isEqualTo(Qualifiers.FULL);
        assertThat(Qualifiers.forTeamGames(82)).isEqualTo(Qualifiers.FULL);
    }
}
