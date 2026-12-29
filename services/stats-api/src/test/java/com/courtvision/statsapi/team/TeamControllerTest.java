package com.courtvision.statsapi.team;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.courtvision.statsapi.alerts.ErrorDigest;
import com.courtvision.statsapi.common.ResourceNotFoundException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@WebMvcTest(TeamController.class)
public class TeamControllerTest {

    @Autowired
    MockMvcTester mvc;

    @MockitoBean
    TeamService teamService;

    // GlobalExceptionHandler needs one; @WebMvcTest doesn't load @Component classes
    @MockitoBean
    ErrorDigest errorDigest;

    @Test
    void get_existingTeam_returns200AndJson() {
        when(teamService.findById(14L)).thenReturn(new TeamResponse(
                14L, "BOS", "Boston", "Celtics",
                "Boston Celtics", "East", "Atlantic"));
    }

    @Test
    void get_unknownTeam_returns404ProblemDetail() {
        when(teamService.findById(99L))
                .thenThrow(new ResourceNotFoundException("team", 99L));

        assertThat(mvc.get().uri("/api/v1/teams/{id}", 99))
                .hasStatus(HttpStatus.NOT_FOUND)
                .hasContentType(MediaType.APPLICATION_PROBLEM_JSON)
                .bodyJson().extractingPath("$.title").isEqualTo("Resource not found");
    }

    @Test
    void get_negativeId_returns400_andNeverCallsService() {
        assertThat(mvc.get().uri("/api/v1/teams/{id}", -1))
                .hasStatus(HttpStatus.BAD_REQUEST)
                .bodyJson().extractingPath("$.detail").isEqualTo("id: must be greater than 0");

        verifyNoInteractions(teamService);
    }

    @Test
    void schedule_seasonBefore1946_returns400() {
        assertThat(mvc.get().uri("/api/v1/teams/{id}/games?season={season}", 14, 1800))
                .hasStatus(HttpStatus.BAD_REQUEST)
                .bodyJson().extractingPath("$.detail").asString().startsWith("season:");
    }
}
