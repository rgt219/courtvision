package com.courtvision.statsapi.game;

import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.courtvision.statsapi.common.ResourceNotFoundException;
import com.courtvision.statsapi.stats.BoxScoreLineResponse;
import com.courtvision.statsapi.stats.PlayerGameStatsRepository;

@Service
@Transactional(readOnly = true)
public class GameService {

    private final GameRepository games;
    private final PlayerGameStatsRepository stats;

    public GameService(GameRepository games, PlayerGameStatsRepository stats) {
        this.games = games;
        this.stats = stats;
    }

    public List<GameResponse> findByDate(LocalDate date) {
        return games.findByGameDateOrderByIdAsc(date).stream().map(GameResponse::from).toList();
    }

    public GameResponse findById(Long id) {
        return games.findWithTeamsById(id)
                .map(GameResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("Team", id));
    }

    public List<BoxScoreLineResponse> boxScore(Long gameId) {
        if (!games.existsById(gameId)) {
            throw new ResourceNotFoundException("Game", gameId);
        }
        return stats.findByGameIdOrderByTeamIdAscPtsDesc(gameId).stream()
                .map(BoxScoreLineResponse::from)
                .toList();
    }

    public GameDay latestDay(LocalDate today) {
        return new GameDay(games.latestFinalDate(today).orElse(null));
    }

}
