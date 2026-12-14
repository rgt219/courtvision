package com.courtvision.statsapi.player;

import static org.assertj.core.api.Assertions.assertThat;

import com.courtvision.statsapi.TestcontainersConfiguration;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase.Replace;
import org.springframework.boot.jpa.test.autoconfigure.TestEntityManager;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.Pageable;

/** Regression test for the "Jamal M finds nobody" bug: search must match across first and last name. */
@DataJpaTest
@AutoConfigureTestDatabase(replace = Replace.NONE)
@Import(TestcontainersConfiguration.class)
class PlayerRepositoryTest {

    @Autowired
    TestEntityManager em;

    @Autowired
    PlayerRepository players;

    @BeforeEach
    void seed() {
        player(1, "Jamal", "Murray");
        player(2, "Jamal", "Shead");
        player(3, "Nikola", "Jokic");
        em.flush();
        em.clear();
    }

    @Test
    void search_matchesAcrossFirstAndLastName() {
        assertThat(names("Jamal M")).containsExactly("Murray");
    }

    @Test
    void search_matchesEitherNameOnItsOwn_ignoringCase() {
        assertThat(names("jamal")).containsExactlyInAnyOrder("Murray", "Shead");
        assertThat(names("JOK")).containsExactly("Jokic");
    }

    @Test
    void search_findsNobodyForANameThatIsNotThere() {
        assertThat(names("Lebron")).isEmpty();
    }

    private java.util.List<String> names(String q) {
        return players.search(q, Pageable.unpaged()).map(Player::getLastName).getContent();
    }

    private void player(int externalId, String first, String last) {
        Player player = new Player(externalId);
        player.setFirstName(first);
        player.setLastName(last);
        em.persist(player);
    }
}
