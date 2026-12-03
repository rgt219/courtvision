package com.courtvision.statsapi.team;

import com.courtvision.statsapi.game.GameRepository;
import com.courtvision.statsapi.game.GameResponse;
import com.courtvision.statsapi.player.PlayerRepository;
import com.courtvision.statsapi.player.PlayerResponse;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true)
public class TeamService {

    private final TeamRepository teams;
    private final PlayerRepository players;
    private final GameRepository games;

    public TeamService(TeamRepository teams, PlayerRepository players, GameRepository games) {
        this.teams = teams;
        this.players = players;
        this.games = games;
    }

    public List<TeamResponse> findAll() {
        return teams.findAll(Sort.by(Team::getFullName)).stream().map(TeamResponse::from).toList();
    }

    public TeamResponse findById(Long id) {
        return TeamResponse.from(getTeam(id));
    }

    public List<PlayerResponse> roster(Long teamId) {
        return players.findByTeamIdOrderByLastNameAsc(teamId).stream().map(PlayerResponse::from).toList();
    }

    public List<GameResponse> schedule(Long teamId, Short season) {
        getTeam(teamId);
        return games.findSchedule(teamId, season).stream().map(GameResponse::from).toList();
    }

    private Team getTeam(Long id) {
        return teams.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Team " + id + " not found"));
    }
}
