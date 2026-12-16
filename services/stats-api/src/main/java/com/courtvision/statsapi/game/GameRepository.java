package com.courtvision.statsapi.game;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.Collection;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface GameRepository extends JpaRepository<Game, Long> {
    Optional<Game> findByExternalId(Integer externalId);

    @EntityGraph(attributePaths = { "homeTeam", "visitorTeam" })
    Optional<Game> findWithTeamsById(Long id);

    @EntityGraph(attributePaths = { "homeTeam", "visitorTeam" })
    List<Game> findByGameDateOrderByIdAsc(LocalDate gameDate);

    @EntityGraph(attributePaths = { "homeTeam", "visitorTeam" })
    @Query("""
                    select g from Game g
                    where (g.homeTeam.id = :teamId or g.visitorTeam.id = :teamId)
                        and g.season = :season
                    order by g.gameDate
            """)
    List<Game> findSchedule(@Param("teamId") Long teamId, @Param("season") Short season);

    List<Game> findByExternalIdIn(Collection<Integer> externalIds);

    @Query("""
            select max(g.gameDate) from Game g
            where g.gameDate <= :onOrBefore and g.status like 'Final%'
            """)
    Optional<LocalDate> latestFinalDate(@Param("onOrBefore") LocalDate onOrBefore);

    @Query("select min(g.gameDate) from Game g where g.gameDate > :after")
    Optional<LocalDate> nextGameDate(@Param("after") LocalDate after);

    @Query("""
            SELECT g.season FROM Game g
            WHERE g.gameDate <= :onOrBefore
            ORDER BY g.gameDate DESC
            LIMIT 1
            """)
    Optional<Short> seasonOn(@Param("onOrBefore") LocalDate onOrBefore);

}