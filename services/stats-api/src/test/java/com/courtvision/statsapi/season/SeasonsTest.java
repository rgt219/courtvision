package com.courtvision.statsapi.season;

import static org.assertj.core.api.Assertions.assertThat;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;

class SeasonsTest {
    @Test
    void forDate_switchesToTheNewSeasonOnAugustFirst() {
        assertThat(Seasons.forDate(LocalDate.of(2026, 7, 31))).isEqualTo(2025);
        assertThat(Seasons.forDate(LocalDate.of(2026, 8, 1))).isEqualTo(2026);
        assertThat(Seasons.forDate(LocalDate.of(2026, 12, 16))).isEqualTo(2026);
        assertThat(Seasons.forDate(LocalDate.of(2027, 4, 20))).isEqualTo(2026);
    }
}