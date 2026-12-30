package com.courtvision.statsapi.seasoncheck;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.courtvision.statsapi.leaders.LeaderBoardService;
import com.courtvision.statsapi.leaders.LeaderColumn;
import com.courtvision.statsapi.leaders.Qualifiers;
import com.courtvision.statsapi.leaders.SeasonQualifiers;
import com.courtvision.statsapi.stats.LeaderStat;
import com.courtvision.statsapi.stats.StatsService;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Sort;

class SeasonCheckTest {

    SeasonCheckQueries queries = mock(SeasonCheckQueries.class);
    SeasonQualifiers qualifiers = mock(SeasonQualifiers.class);
    LeaderBoardService leaderBoard = mock(LeaderBoardService.class);
    StatsService stats = mock(StatsService.class);
    SeasonCheck check = new SeasonCheck(queries, qualifiers, leaderBoard, stats);

    @BeforeEach
    void minimums() {
        when(qualifiers.forSeason(anyInt())).thenReturn(new Qualifiers(20, 500));
    }

    static final String NULLS = "totals are NULL";

    static RuntimeException boom() {
        RuntimeException error = new IllegalStateException(NULLS);
        error.setStackTrace(new StackTraceElement[0]);
        return error;
    }

    @Test
    void check_aHealthySeason_findsNothing_andLoadsEveryPage() {
        assertThat(check.check(2025)).isEmpty();

        verify(leaderBoard)
                .table(2025, 20, LeaderColumn.PTS, Sort.Direction.DESC, null, 0, 25);
        for (LeaderStat stat : LeaderStat.values()) {
            verify(stats).leaders(stat, 2025, 20, 10);
        }
        verify(stats).teamRatings(2025);
    }

    @Test
    void check_aFailingPage_isWrittenDown_andTheOthersStillRun() {
        when(leaderBoard.table(eq(1980), anyInt(), eq(LeaderColumn.PTS),
                eq(Sort.Direction.DESC), isNull(), eq(0), eq(25))).thenThrow(boom());
        when(stats.leaders(LeaderStat.STL, 1980, 20, 10)).thenThrow(boom());

        List<SeasonFailure> failures = check.check(1980);

        assertThat(failures).extracting(SeasonFailure::page)
                .containsExactly("leaders table", "leaders STL");
        // Mockito refills a thrown exception's stack: the error ends with the mock's line
        assertThat(failures).allSatisfy(failure -> assertThat(failure.error())
                .startsWith("IllegalStateException: " + NULLS));
        verify(stats).teamRatings(1980);  // still loaded after two failures
    }

    @Test
    void check_whenTheMinimumsFail_stopsThatSeason() {
        when(qualifiers.forSeason(1984)).thenThrow(boom());

        assertThat(check.check(1984)).extracting(SeasonFailure::page)
                .containsExactly("minimums");
        verifyNoInteractions(leaderBoard, stats);
    }

    @Test
    void runAll_checksEverySeason_andCollectsTheFailures() {
        when(queries.seasons()).thenReturn(List.of(1980, 1981, 2025));
        when(stats.teamRatings(1981)).thenThrow(boom());

        SeasonCheckResult result = check.runAll();

        assertThat(result.seasonsChecked()).isEqualTo(3);
        assertThat(result.failedSeasons()).containsExactly(1981);
        assertThat(result.failures()).extracting(SeasonFailure::page)
                .containsExactly("team ratings");
    }
}
