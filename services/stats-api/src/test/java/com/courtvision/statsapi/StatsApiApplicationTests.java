package com.courtvision.statsapi;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class StatsApiApplicationTests {

	@Autowired
	MockMvcTester mvc;

	@Test
	void contextLoads() {
	}

	@Test
	void unknownTeam_returns404_endToEnd() {
		assertThat(mvc.get().uri("/api/v1/teams/{id}", 999999))
				.hasStatus(HttpStatus.NOT_FOUND)
				.bodyJson().extractingPath("$.detail").isEqualTo("Team 999999 not found");
	}

}
