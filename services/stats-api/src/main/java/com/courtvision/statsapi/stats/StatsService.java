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
    private final PlayerRepository players;

    public StatsService(StatsQueries queries, PlayerRepository players) {
        this.queries = queries;
        this.players = players;
    }

    public SeasonAverages seasonAverages(Long playerId, int season) {
        requirePlayer(playerId);

        SeasonAverages averages = queries.seasonAverages(playerId, season);
        if (averages.gamesPlayed() == 0) {
            throw new ResourceNotFoundException(season + "regular-season averages for player", playerId);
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

    private void requirePlayer(Long playerId) {
        if (!players.existsById(playerId)) {
            throw new ResourceNotFoundException("Player", playerId);
        }
    }
}
