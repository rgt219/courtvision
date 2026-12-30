package com.courtvision.statsapi.ingestion;

import static org.assertj.core.api.Assertions.assertThat;

import com.courtvision.statsapi.TestcontainersConfiguration;
import com.courtvision.statsapi.gamedetail.GameDetailQueries;
import com.courtvision.statsapi.gamedetail.PlayResponse;
import com.courtvision.statsapi.gamedetail.ShotResponse;
import com.courtvision.statsapi.gamedetail.TeamGameStats;
import com.courtvision.statsapi.gamedetail.WinPoint;
import com.courtvision.statsapi.ingestion.balldontlie.DateRange;
import com.courtvision.statsapi.ingestion.balldontlie.PlayDto;
import com.courtvision.statsapi.ingestion.balldontlie.ShotDto;
import com.courtvision.statsapi.ingestion.balldontlie.StatDto.IdRef;
import com.courtvision.statsapi.ingestion.balldontlie.WinProbabilityDto;
import com.courtvision.statsapi.ingestion.balldontlie.WinProbabilityDto.PlayRef;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase.Replace;
import org.springframework.boot.jdbc.test.autoconfigure.JdbcTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;

@JdbcTest
@AutoConfigureTestDatabase(replace = Replace.NONE)
@Import({ TestcontainersConfiguration.class, GameDetailWriter.class,
        GameDetailQueries.class })
class GameDetailWriterTest {

    // Our ids, and balldontlie's (external) ids, which the DTOs use
    static final long DEN = 1, LAL = 2, JOKIC = 10, GAME = 100;
    static final int DEN_EXT = 8, LAL_EXT = 14, JOKIC_EXT = 246, GAME_EXT = 18447001;

    @Autowired
    JdbcClient jdbc;

    @Autowired
    GameDetailWriter writer;

    @Autowired
    GameDetailQueries queries;

    @BeforeEach
    void seed() {
        jdbc.sql("""
                INSERT INTO team (id, external_id, abbreviation, city, name, full_name)
                VALUES (1, 8, 'DEN', 'Denver', 'Nuggets', 'Denver Nuggets'),
                       (2, 14, 'LAL', 'Los Angeles', 'Lakers', 'Los Angeles Lakers')
                """).update();
        jdbc.sql("""
                INSERT INTO player (id, external_id, first_name, last_name, team_id)
                VALUES (10, 246, 'Nikola', 'Jokic', 1)
                """).update();
        game(GAME, GAME_EXT, "2026-11-02", "Final");
        game(101, 18447002, "2026-11-03", "Final");
        game(102, 18447003, "2026-11-04", "7:00 pm ET");  // not played yet
    }

    static PlayDto play(int order, int period, String clock, Integer team, int home,
            int away, boolean scoring, String text) {
        return new PlayDto(order, scoring ? "Jump Shot" : "Jumpball", text, home, away,
                period, clock, scoring, scoring, scoring ? 2 : null,
                team == null ? null : new IdRef(team));
    }

    List<PlayDto> plays = List.of(
            play(1, 1, "12:00", null, 0, 0, false, "Jump ball"),
            play(2, 1, "11:40", DEN_EXT, 2, 0, true, "Jokic makes 12-foot jumper"),
            play(3, 2, "6:00", LAL_EXT, 2, 2, true, "James makes layup"));

    List<ShotDto> shots = List.of(new ShotDto(900001L, JOKIC_EXT, DEN_EXT, 1, "11:40", true,
            2, "Jump Shot", 12.0, 25.0, 12.5, "Mid-Range", "Center(C)", "8-16 ft."));

    List<WinProbabilityDto> points = List.of(
            new WinProbabilityDto(new PlayRef(1, "11:40", 2, 0), 0.62, null),
            new WinProbabilityDto(null, 1.0, null));  // no play: kept, not on the timeline

    @Test
    void save_storesPlaysShotsAndWinProbability_withOurIds() {
        DetailCounts counts = writer.save(GAME, plays, shots, points);

        assertThat(counts).isEqualTo(new DetailCounts(3, 1, 2));
        List<PlayResponse> saved = queries.plays(GAME);
        assertThat(saved).extracting(PlayResponse::team)
                .containsExactly(null, "DEN", "LAL");
        assertThat(saved.get(2).elapsedSeconds()).isEqualTo(1080);  // Q2, 6:00 left
        ShotResponse shot = queries.shots(GAME).getFirst();
        assertThat(shot.player()).isEqualTo("Nikola Jokic");
        assertThat(shot.playerId()).isEqualTo(JOKIC);
        assertThat(shot.xFt()).isEqualTo(25.0);
        assertThat(queries.winProbability(GAME)).singleElement()
                .extracting(WinPoint::homeWinProbability).isEqualTo(0.62);
    }

    @Test
    void save_again_replacesTheGamesRows() {
        writer.save(GAME, plays, shots, points);
        writer.save(GAME, plays.subList(0, 2), shots, points);

        assertThat(queries.plays(GAME)).hasSize(2);
        assertThat(queries.shots(GAME)).hasSize(1);
        assertThat(jdbc.sql("SELECT plays FROM game_details WHERE game_id = 100")
                .query(Integer.class).single()).isEqualTo(2);
    }

    @Test
    void gamesToLoad_wholeSeason_onlyFinishedGamesNotLoadedYet() {
        writer.save(GAME, plays, shots, points);

        assertThat(writer.gamesToLoad(2026, DateRange.ALL))
                .containsExactly(new GameRef(101, 18447002));
    }

    @Test
    void gamesToLoad_aDateRange_reloadsEveryFinishedGameInIt() {
        writer.save(GAME, plays, shots, points);
        DateRange days = new DateRange(LocalDate.parse("2026-11-01"),
                LocalDate.parse("2026-11-04"));

        assertThat(writer.gamesToLoad(2026, days)).extracting(GameRef::id)
                .containsExactly(GAME, 101L);
    }

    @Test
    void saveTeamStats_storesEachKnownTeam_andReplacesTheGamesRows() {
        writer.saveTeamStats(GAME, List.of(new TeamGameTotals(DEN_EXT, 1, 1, 1, 1)));
        int saved = writer.saveTeamStats(GAME, List.of(
                new TeamGameTotals(DEN_EXT, 48, 12, 18, null),
                new TeamGameTotals(LAL_EXT, 40, 9, 11, 14),
                new TeamGameTotals(999, 1, 1, 1, 1)));  // a team we don't have

        assertThat(saved).isEqualTo(2);
        assertThat(queries.teamStats(GAME)).containsExactly(
                new TeamGameStats("DEN", 48, 12, 18, null),
                new TeamGameStats("LAL", 40, 9, 11, 14));
    }

    @Test
    void gamesWithoutTeamStats_wholeSeason_skipsGamesThatHaveThem() {
        writer.saveTeamStats(GAME, List.of(new TeamGameTotals(DEN_EXT, 1, 1, 1, 1)));

        assertThat(writer.gamesWithoutTeamStats(2026, DateRange.ALL))
                .containsExactly(new GameRef(101, 18447002));
    }

    private void game(long id, int externalId, String date, String status) {
        jdbc.sql("""
                INSERT INTO game (id, external_id, game_date, season, postseason, status,
                    home_team_id, visitor_team_id)
                VALUES (?, ?, ?, 2026, FALSE, ?, 1, 2)
                """)
                .params(id, externalId, LocalDate.parse(date), status)
                .update();
    }
}
