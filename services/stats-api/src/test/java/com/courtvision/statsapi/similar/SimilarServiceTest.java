package com.courtvision.statsapi.similar;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.courtvision.statsapi.common.ResourceNotFoundException;
import com.courtvision.statsapi.player.PlayerRepository;
import java.util.List;
import java.util.stream.LongStream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class SimilarServiceTest {

    @Mock
    SimilarSeasons seasons;

    @Mock
    PlayerRepository players;

    @InjectMocks
    SimilarService service;

    /** Seven players' 2025 seasons, each one step further from player 1's. */
    static List<ScoredSeason> sevenPlayers() {
        return LongStream.rangeClosed(1, 7)
                .mapToObj(id -> SimilarMathTest.scored(id, 2025,
                        SimilarMathTest.average(0, (id - 1) * 0.5)))
                .toList();
    }

    @Test
    void similar_unknownPlayer_throwsNotFound() {
        when(players.existsById(99L)).thenReturn(false);

        assertThatThrownBy(() -> service.similar(99L, 2025))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Player");
        verifyNoInteractions(seasons);
    }

    @Test
    void similar_hisSeason_andTheFiveClosestOthers() {
        when(players.existsById(1L)).thenReturn(true);
        when(seasons.all()).thenReturn(sevenPlayers());

        Similarity similarity = service.similar(1L, 2025);

        assertThat(similarity.stats()).hasSize(8).startsWith("Minutes", "Points");
        assertThat(similarity.player().profile().playerId()).isEqualTo(1L);
        assertThat(similarity.player().similarity()).isEqualTo(100);
        assertThat(similarity.matches()).extracting(m -> m.profile().playerId())
                .containsExactly(2L, 3L, 4L, 5L, 6L);
    }

    @Test
    void similar_aSeasonBelowTheMinimums_hasNoPlayerAndNoMatches() {
        when(players.existsById(1L)).thenReturn(true);
        when(seasons.all()).thenReturn(sevenPlayers());

        Similarity similarity = service.similar(1L, 2019);

        assertThat(similarity.player()).isNull();
        assertThat(similarity.matches()).isEmpty();
        assertThat(similarity.minGames()).isEqualTo(10);
        assertThat(similarity.minMinutes()).isEqualTo(12);
    }
}
