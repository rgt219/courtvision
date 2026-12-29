package com.courtvision.statsapi.player;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isA;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.courtvision.statsapi.alerts.ErrorDigest;
import com.courtvision.statsapi.common.PageResponse;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@WebMvcTest(PlayerController.class)
class PlayerControllerTest {

    @Autowired
    MockMvcTester mvc;

    @MockitoBean
    PlayerService playerService;

    // GlobalExceptionHandler needs one; @WebMvcTest doesn't load @Component classes
    @MockitoBean
    ErrorDigest errorDigest;

    @Test
    void search_unknownSort_returns400_andNeverCallsService() {
        assertThat(mvc.get().uri("/api/v1/players?sort=zzz"))
                .hasStatus(HttpStatus.BAD_REQUEST)
                .bodyJson().extractingPath("$.detail").asString().startsWith("sort: can't sort by 'zzz'");

        verifyNoInteractions(playerService);
    }

    @Test
    void search_knownSort_returns200() {
        when(playerService.search(any(), any(), any()))
                .thenReturn(new PageResponse<>(List.of(), 0, 20, 0, 0));

        assertThat(mvc.get().uri("/api/v1/players?sort=draftYear,desc")).hasStatusOk();
        assertThat(mvc.get().uri("/api/v1/players")).hasStatusOk();
    }

    @Test
    void search_whenTheServiceFails_returns500_andReportsTheFullAddress() {
        when(playerService.search(any(), any(), any()))
                .thenThrow(new IllegalStateException("database down"));

        assertThat(mvc.get().uri("/api/v1/players?search=bird&season=1980"))
                .hasStatus(HttpStatus.INTERNAL_SERVER_ERROR);

        verify(errorDigest).record(eq("GET /api/v1/players?search=bird&season=1980"),
                isA(IllegalStateException.class));
    }
}
