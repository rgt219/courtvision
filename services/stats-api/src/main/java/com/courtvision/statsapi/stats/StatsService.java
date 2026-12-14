package com.courtvision.statsapi.stats;

import com.courtvision.statsapi.common.ResourceNotFoundException;
import com.courtvision.statsapi.player.PlayerRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class StatsService {

    private final StatsQueries queries;
    private final TeamContextQueries context;
    private final PlayerRepository players;

    public StatsService(StatsQueries queries, TeamContextQueries context, PlayerRepository players) {
        this.queries = queries;
        this.context = context;
        this.players = players;
    }

    public SeasonAverages seasonAverages(Long playerId, int season) {
        requirePlayer(playerId);

        SeasonAverages averages = queries.seasonAverages(playerId, season);
        if (averages.gamesPlayed() == 0) {
            throw new ResourceNotFoundException(season + " regular-season averages for player", playerId);
        }
        return averages;
    }

    public List<GameLogLine> gameLog(Long playerId, int season) {
        requirePlayer(playerId);
        return queries.gameLog(playerId, season);
    }

    public List<LeaderRow> leaders(LeaderStat stat, int season, int minGames, int limit) {
        return queries.leaders(stat, season, minGames, limit);
    }

    public PlayerAdvanced playerAdvanced(Long playerId, int season) {
        requirePlayer(playerId);
        PlayerAdvanced advanced = context.playerAdvanced(playerId, season);
        if (advanced.gamesPlayed() == 0) {
            throw new ResourceNotFoundException(season + " advanced stats for player", playerId);
        }
        return advanced;
    }

    public List<TeamRating> teamRatings(int season) {
        return context.teamRatings(season);
    }

    public List<TeamPlayerStats> teamPlayerStats(Long teamId, int season) {
        return queries.teamPlayerStats(teamId, season);
    }

    private void requirePlayer(Long playerId) {
        if (!players.existsById(playerId)) {
            throw new ResourceNotFoundException("Player", playerId);
        }
    }
}
