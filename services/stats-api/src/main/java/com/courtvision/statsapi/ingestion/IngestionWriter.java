package com.courtvision.statsapi.ingestion;

import com.courtvision.statsapi.game.Game;
import com.courtvision.statsapi.game.GameRepository;
import com.courtvision.statsapi.ingestion.balldontlie.GameDto;
import com.courtvision.statsapi.ingestion.balldontlie.PlayerDto;
import com.courtvision.statsapi.ingestion.balldontlie.StatDto;
import com.courtvision.statsapi.ingestion.balldontlie.TeamDto;
import com.courtvision.statsapi.player.Player;
import com.courtvision.statsapi.player.PlayerRepository;
import com.courtvision.statsapi.stats.PlayerGameStats;
import com.courtvision.statsapi.stats.PlayerGameStatsRepository;
import com.courtvision.statsapi.team.Team;
import com.courtvision.statsapi.team.TeamRepository;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class IngestionWriter {

    private static final Logger log = LoggerFactory.getLogger(IngestionWriter.class);

    private final TeamRepository teams;
    private final PlayerRepository players;
    private final GameRepository games;
    private final PlayerGameStatsRepository stats;

    public IngestionWriter(TeamRepository teams, PlayerRepository players, GameRepository games,
            PlayerGameStatsRepository stats) {
        this.teams = teams;
        this.players = players;
        this.games = games;
        this.stats = stats;
    }

    @Transactional
    public void saveTeams(List<TeamDto> dtos) {
        for (TeamDto dto : dtos) {
            Team team = teams.findByExternalId(dto.id())
                    .orElseGet(() -> new Team(dto.id()));
            team.setAbbreviation(dto.abbreviation());
            team.setCity(dto.city());
            team.setName(dto.name());
            team.setFullName(dto.fullName());
            team.setConference(dto.conference());
            team.setDivision(dto.division());
            teams.save(team);
        }
    }

    @Transactional
    public void savePlayers(List<PlayerDto> dtos) {
        Map<Integer, Team> teamsByExternalId = teams.findAll().stream()
                .collect(Collectors.toMap(Team::getExternalId, Function.identity()));

        for (PlayerDto dto : dtos) {
            Player player = players.findByExternalId(dto.id())
                    .orElseGet(() -> new Player(dto.id()));
            player.setFirstName(dto.firstName());
            player.setLastName(dto.lastName());
            player.setPosition(dto.position());
            player.setHeight(dto.height());
            player.setWeightLbs(parseShort(dto.weight()));
            player.setJerseyNumber(dto.jerseyNumber());
            player.setCollege(dto.college());
            player.setCountry(dto.country());
            player.setDraftYear(toShort(dto.draftYear()));
            player.setDraftRound(toShort(dto.draftRound()));
            player.setDraftNumber(toShort(dto.draftNumber()));
            player.setTeam(dto.team() == null ? null : teamsByExternalId.get(dto.team().id()));
            players.save(player);
        }
    }

    @Transactional
    public int saveGames(List<GameDto> dtos) {
        Map<Integer, Team> teamsByExternalId = teams.findAll().stream()
                .collect(Collectors.toMap(Team::getExternalId, Function.identity()));

        int saved = 0;

        for (GameDto dto : dtos) {
            Team home = teamsByExternalId.get(dto.homeTeam().id());
            Team visitor = teamsByExternalId.get(dto.visitorTeam().id());
            if (home == null || visitor == null) {
                log.warn("Skipping game {}: unknown team (run the teams step first)", dto.id());
                continue;
            }

            Game game = games.findByExternalId(dto.id())
                    .orElseGet(() -> new Game(dto.id()));

            game.setGameDate(LocalDate.parse(dto.date().substring(0, 10)));
            game.setSeason((short) dto.season());
            game.setPostseason(dto.postseason());
            game.setStatus(dto.status());
            game.setHomeTeam(home);
            game.setVisitorTeam(visitor);
            game.setHomeTeamScore(toShort(dto.homeTeamScore()));
            game.setVisitorTeamScore(toShort(dto.visitorTeamScore()));
            games.save(game);
            saved++;
        }
        return saved;
    }

    @Transactional
    public int saveStats(List<StatDto> dtos) {
        if (dtos.isEmpty()) {
            return 0;
        }

        Map<Integer, Team> teamsByExternalId = teams.findAll().stream()
                .collect(Collectors.toMap(Team::getExternalId, Function.identity()));

        Map<Integer, Player> playersByExternalId = players.findByExternalIdIn(
                dtos.stream().map(dto -> dto.player().id()).collect(Collectors.toSet())).stream()
                .collect(Collectors.toMap(Player::getExternalId, Function.identity()));

        Map<Integer, Game> gamesByExternalId = games.findByExternalIdIn(
                dtos.stream().map(dto -> dto.game().id()).collect(Collectors.toSet())).stream()
                .collect(Collectors.toMap(Game::getExternalId, Function.identity()));

        List<Long> gameIds = gamesByExternalId.values().stream().map(Game::getId).toList();
        Map<StatKey, PlayerGameStats> existing = stats.findByGameIdIn(gameIds).stream()
                .collect(Collectors.toMap(
                        line -> new StatKey(line.getPlayer().getId(), line.getGame().getId()),
                        Function.identity()));

        List<PlayerGameStats> toSave = new ArrayList<>();
        int skipped = 0;

        for (StatDto dto : dtos) {
            Player player = playersByExternalId.get(dto.player().id());
            Game game = gamesByExternalId.get(dto.game().id());
            Team team = teamsByExternalId.get(dto.team().id());

            if (player == null || game == null || team == null) {
                skipped++;
                continue;
            }

            StatKey key = new StatKey(player.getId(), game.getId());
            PlayerGameStats line = existing.get(key);

            if (line == null) {
                line = new PlayerGameStats(player, game, team);
            }

            line.setTeam(team);
            line.setSecondsPlayed(MinutesParser.toSeconds(dto.min()));
            line.setPts(toShort((dto.pts())));
            line.setReb(toShort(dto.reb()));
            line.setOreb(toShort(dto.oreb()));
            line.setDreb(toShort(dto.dreb()));
            line.setAst(toShort(dto.ast()));
            line.setStl(toShort(dto.stl()));
            line.setBlk(toShort(dto.blk()));
            line.setTurnover(toShort(dto.turnover()));
            line.setPf(toShort(dto.pf()));
            line.setFgm(toShort(dto.fgm()));
            line.setFga(toShort(dto.fga()));
            line.setFg3m(toShort(dto.fg3m()));
            line.setFg3a(toShort(dto.fg3a()));
            line.setFtm(toShort(dto.ftm()));
            line.setFta(toShort(dto.fta()));

            toSave.add(line);
        }

        stats.saveAll(toSave);
        if (skipped > 0) {
            log.warn("Skipped {} stat lines with an unknown player, game or team", skipped);
        }

        return toSave.size();
    }

    private static Short parseShort(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            return Short.valueOf(value.trim());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private static Short toShort(Integer value) {
        return value == null ? null : value.shortValue();
    }

    private record StatKey(Long playerId, Long gameId) {

    }
}