package com.courtvision.statsapi.gamedetail;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class GameClockTest {

    @Test
    void secondsLeft_readsMinutesAndSeconds_orPlainSeconds() {
        assertThat(GameClock.secondsLeft("11:32")).isEqualTo(692);
        assertThat(GameClock.secondsLeft("0:07")).isEqualTo(7);
        assertThat(GameClock.secondsLeft("45.3")).isEqualTo(45);
        assertThat(GameClock.secondsLeft(" 12:00 ")).isEqualTo(720);
    }

    @Test
    void secondsLeft_nothingUsable_isNull() {
        assertThat(GameClock.secondsLeft(null)).isNull();
        assertThat(GameClock.secondsLeft("")).isNull();
        assertThat(GameClock.secondsLeft("halftime")).isNull();
    }

    @Test
    void elapsedSeconds_countsFromTipOffAcrossQuarters() {
        assertThat(GameClock.elapsedSeconds(1, "12:00")).isZero();
        assertThat(GameClock.elapsedSeconds(2, "6:00")).isEqualTo(1080);
        assertThat(GameClock.elapsedSeconds(4, "0:00")).isEqualTo(2880);
    }

    @Test
    void elapsedSeconds_overtimesAreFiveMinutes() {
        assertThat(GameClock.elapsedSeconds(5, "5:00")).isEqualTo(2880);
        assertThat(GameClock.elapsedSeconds(6, "2:30")).isEqualTo(2880 + 300 + 150);
    }

    @Test
    void elapsedSeconds_withoutAClockOrPeriod_isNull() {
        assertThat(GameClock.elapsedSeconds(3, null)).isNull();
        assertThat(GameClock.elapsedSeconds(0, "5:00")).isNull();
    }
}
