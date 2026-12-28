package com.courtvision.statsapi.player;

import static org.assertj.core.api.Assertions.assertThat;

import com.courtvision.statsapi.TestcontainersConfiguration;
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
@Import({ TestcontainersConfiguration.class, PlayerFinder.class })
class PlayerFinderTest {

    static final long LAL = 1, BOS = 2;
    static final long LEBRON = 10, WORTHY = 11, BIRD = 12, ROOKIE = 13;

    @Autowired
    JdbcClient jdbc;

    @Autowired
    PlayerFinder finder;

    @BeforeEach
    void seed() {
        team(LAL, "LAL");
        team(BOS, "BOS");
        player(LEBRON, "LeBron", "James", LAL);
        player(WORTHY, "James", "Worthy", null); // retired: no team now
        player(BIRD, "Larry", "Bird", null);
        player(ROOKIE, "Jameson", "Newcomer", BOS); // no games yet
        game(100, "1985-11-01", 1985, false, LAL, BOS);
        game(101, "1991-03-01", 1990, false, BOS, LAL);
        game(102, "1991-05-20", 1990, true, LAL, BOS); // playoffs
        game(200, "2025-10-22", 2025, false, LAL, BOS);
        line(WORTHY, 100, LAL, 2100);
        line(WORTHY, 101, LAL, 1900);
        line(WORTHY, 102, LAL, 2000);
        line(BIRD, 100, BOS, 2400);
        line(BIRD, 101, BOS, 0); // did not play
        line(LEBRON, 200, LAL, 2200);
    }

    @Test
    void find_mostRecentPlayersFirst_thenNoGamesYet() {
        List<PlayerMatch> found = finder.find("james", 8);

        assertThat(found).extracting(PlayerMatch::lastName)
                .containsExactly("James", "Worthy", "Newcomer");
    }

    @Test
    void find_givesTheRegularSeasonsHePlayed() {
        PlayerMatch worthy = finder.find("worthy", 8).getFirst();

        // the playoff game (102) doesn't count
        assertThat(worthy.firstSeason()).isEqualTo(1985);
        assertThat(worthy.lastSeason()).isEqualTo(1990);
        assertThat(worthy.gamesPlayed()).isEqualTo(2);
        assertThat(worthy.team()).isNull();
    }

    @Test
    void find_skipsGamesHeDidNotPlay() {
        PlayerMatch bird = finder.find("larry b", 8).getFirst();

        assertThat(bird.lastSeason()).isEqualTo(1985); // 1990's line was a DNP
        assertThat(bird.gamesPlayed()).isEqualTo(1);
    }

    @Test
    void find_aPlayerWithNoGames_hasNoSeasons_andKeepsHisTeam() {
        PlayerMatch rookie = finder.find("newcomer", 8).getFirst();

        assertThat(rookie.firstSeason()).isNull();
        assertThat(rookie.gamesPlayed()).isZero();
        assertThat(rookie.team()).isEqualTo("BOS");
        assertThat(rookie.teamId()).isEqualTo(BOS);
    }

    @Test
    void find_returnsAtMostTheLimit() {
        assertThat(finder.find("james", 2)).hasSize(2);
    }

    private void team(long id, String abbreviation) {
        jdbc.sql("""
                INSERT INTO team (id, external_id, abbreviation, city, name, full_name)
                VALUES (?, ?, ?, 'City', ?, ?)
                """)
                .params(id, (int) id, abbreviation, abbreviation, abbreviation)
                .update();
    }

    private void player(long id, String first, String last, Long teamId) {
        jdbc.sql("""
                INSERT INTO player (id, external_id, first_name, last_name, team_id)
                VALUES (?, ?, ?, ?, ?)
                """)
                .params(id, (int) id, first, last, teamId)
                .update();
    }

    private void game(long id, String date, int season, boolean postseason, long home,
            long visitor) {
        jdbc.sql("""
                INSERT INTO game (id, external_id, game_date, season, postseason, status,
                    home_team_id, visitor_team_id)
                VALUES (?, ?, ?, ?, ?, 'Final', ?, ?)
                """)
                .params(id, (int) id, LocalDate.parse(date), season, postseason, home,
                        visitor)
                .update();
    }

    /** Only what the finder reads: who, which game, for whom, and the seconds played. */
    private void line(long player, long game, long team, int seconds) {
        jdbc.sql("""
                INSERT INTO player_game_stats (player_id, game_id, team_id, seconds_played)
                VALUES (?, ?, ?, ?)
                """)
                .params(player, game, team, seconds)
                .update();
    }
}
