package com.courtvision.statsapi.team;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

public class TeamSummaryTest {

    @Test
    void from_copiesIdAbbreviationAndFullName() {
        Team team = new Team(2);
        team.setAbbreviation("BOS");
        team.setFullName("Boston Celtics");

        TeamSummary summary = TeamSummary.from(team);

        assertThat(summary.abbreviation()).isEqualTo("BOS");
        assertThat(summary.fullName()).isEqualTo("Boston Celtics");
    }

    @Test
    void from_nullTeam_returnsNull() {
        assertThat(TeamSummary.from(null)).isNull();
    }
}
