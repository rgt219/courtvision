package com.courtvision.statsapi.ingestion;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.ValueSource;

class MinutesParserTest {

    @ParameterizedTest(name = "\"{0}\" is {1} seconds")
    @CsvSource({
            "34:12, 2052",
            "30, 1800",
            "0:45, 45",
            "00, 0",
            "48:00, 2880"
    })
    void toSeconds_validMinutes_returnsNull(String min, int expectedSeconds) {
        assertThat(MinutesParser.toSeconds(min)).isEqualTo(expectedSeconds);
    }

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = { "   ", "DNP", "12:xx" })
    void toSeconds_unusableValue_returnsNull(String min) {
        assertThat(MinutesParser.toSeconds(min)).isNull();
    }
}
