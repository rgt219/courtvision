package com.courtvision.statsapi.ingestion;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

class SeasonRangeTest {

    @Test
    void newestFirst_countsDownFromTheNewestSeason() {
        assertThat(new SeasonRange(2022, 2024).newestFirst())
                .containsExactly(2024, 2023, 2022);
    }

    @Test
    void newestFirst_oneSeason_isJustThatSeason() {
        assertThat(new SeasonRange(1979, 1979).newestFirst()).containsExactly(1979);
    }

    @Test
    void newestFirst_wholeBackfill_hasEverySeasonOnce() {
        assertThat(new SeasonRange(1979, 2024).newestFirst())
                .hasSize(46)
                .startsWith(2024)
                .endsWith(1979)
                .doesNotHaveDuplicates();
    }

    @Test
    void constructor_newestBeforeOldest_isRejected() {
        assertThatThrownBy(() -> new SeasonRange(2024, 1979))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("oldest first");
    }

    @Test
    void constructor_beforeTheFirstSeason_isRejected() {
        assertThatThrownBy(() -> new SeasonRange(1900, 1950))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("1946");
    }
}
