package com.courtvision.statsapi.player;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.courtvision.statsapi.game.Game;

public interface PlayerRepository extends JpaRepository<Player, Long> {
        Optional<Player> findByExternalId(Integer externalId);

        @EntityGraph(attributePaths = "team")
        Optional<Player> findWithTeamById(Long id);

        @EntityGraph(attributePaths = "team")
        Page<Player> findAllBy(Pageable pageable);

        @EntityGraph(attributePaths = "team")
        @Query("""
                                select p from Player p
                                where p.lastName like concat('%', :q, '%')
                                or p.firstName like concat('%', :q, '%')
                        """)
        Page<Player> search(@Param("q") String q, Pageable pageable);

        List<Player> findByTeamIdOrderByLastNameAsc(Long teamId);

        List<Player> findByExternalIdIn(Collection<Integer> externalIds);

        @EntityGraph(attributePaths = "team")
        @Query("""
                        select p from Player p
                        where p.id in (
                            select s.player.id from PlayerGameStats s
                            where s.team.id = :teamId
                              and s.game.season = :season
                              and s.secondsPlayed > 0)
                        order by p.lastName, p.firstName
                        """)
        List<Player> findSeasonRoster(@Param("teamId") Long teamId, @Param("season") Short season);

        @EntityGraph(attributePaths = "team")
        @Query("""
                        select p from Player p
                        where (p.lastName like concat('%', :q, '%') or p.firstName like concat('%', :q, '%'))
                        and p.id in (
                        select s.player.id from PlayerGameStats s
                        where s.game.season = :season
                        and s.secondsPlayed > 0)
                        """)
        Page<Player> searchInSeason(@Param("q") String q, @Param("season") Short season, Pageable pageable);
}