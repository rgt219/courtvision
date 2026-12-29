package com.courtvision.statsapi.common;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;

class RequestAddressTest {

    @Test
    void of_withAQueryString_keepsIt() {
        MockHttpServletRequest request =
                new MockHttpServletRequest("GET", "/api/v1/leaders/table");
        request.setQueryString("season=1980&sort=pts");

        assertThat(RequestAddress.of(request))
                .isEqualTo("GET /api/v1/leaders/table?season=1980&sort=pts");
    }

    @Test
    void of_withoutAQueryString_hasNoQuestionMark() {
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/v1/teams");

        assertThat(RequestAddress.of(request)).isEqualTo("GET /api/v1/teams");
    }

    @Test
    void of_withAnEmptyQueryString_hasNoQuestionMark() {
        MockHttpServletRequest request =
                new MockHttpServletRequest("POST", "/api/v1/teams");
        request.setQueryString("");

        assertThat(RequestAddress.of(request)).isEqualTo("POST /api/v1/teams");
    }
}
