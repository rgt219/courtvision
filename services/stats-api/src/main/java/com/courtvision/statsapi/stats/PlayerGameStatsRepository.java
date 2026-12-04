package com.courtvision.statsapi.stats;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PlayerGameStatsRepository extends JpaRepository<PlayerGameStats, Long> {
    Optional<PlayerGameStats> findByPlayerIdAndGameId(Long playerId, Long gameId);

    @EntityGraph(attributePaths = { "player", "game" })
    List<PlayerGameStats> findByGameIdIn(Collection<Long> gameIds);

    @EntityGraph(attributePaths = { "player", "team" })
    List<PlayerGameStats> findByGameIdOrderByTeamIdAscPtsDesc(Long gameId);
}
