package com.courtvision.statsapi.ingestion;

import com.courtvision.statsapi.game.Game;
import com.courtvision.statsapi.game.GameRepository;
import com.courtvision.statsapi.ingestion.balldontlie.GameDto;
import com.courtvision.statsapi.ingestion.balldontlie.PlayerDto;
import com.courtvision.statsapi.ingestion.balldontlie.TeamDto;
import com.courtvision.statsapi.player.Player;
import com.courtvision.statsapi.player.PlayerRepository;
import com.courtvision.statsapi.team.Team;
import com.courtvision.statsapi.team.TeamRepository;

import java.time.LocalDate;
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

    public IngestionWriter(TeamRepository teams, PlayerRepository players, GameRepository games) {
        this.teams = teams;
        this.players = players;
        this.games = games;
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
}