package com.courtvision.statsapi.gamedetail;

import com.courtvision.statsapi.common.ResourceNotFoundException;
import com.courtvision.statsapi.game.GameRepository;
import java.util.List;
import org.springframework.stereotype.Service;

/**
 * A game's play-by-play, shots, win probability and flow. An unknown game is a 404; a game
 * whose details weren't loaded (before 2025-26, or not finished) gives empty lists.
 */
@Service
public class GameDetailService {

    private final GameRepository games;
    private final GameDetailQueries queries;

    public GameDetailService(GameRepository games, GameDetailQueries queries) {
        this.games = games;
        this.queries = queries;
    }

    public List<PlayResponse> plays(long gameId) {
        requireGame(gameId);
        return queries.plays(gameId);
    }

    public List<ShotResponse> shots(long gameId) {
        requireGame(gameId);
        return queries.shots(gameId);
    }

    public List<WinPoint> winProbability(long gameId) {
        requireGame(gameId);
        return queries.winProbability(gameId);
    }

    public List<TeamGameStats> teamStats(long gameId) {
        requireGame(gameId);
        return queries.teamStats(gameId);
    }

    public GameFlow flow(long gameId) {
        requireGame(gameId);
        return GameFlow.from(queries.scorePoints(gameId));
    }

    private void requireGame(long gameId) {
        if (!games.existsById(gameId)) {
            throw new ResourceNotFoundException("Game", gameId);
        }
    }
}
