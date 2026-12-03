package com.courtvision.statsapi.game;

import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.courtvision.statsapi.common.ResourceNotFoundException;

@Service
@Transactional(readOnly = true)
public class GameService {

    private final GameRepository games;

    public GameService(GameRepository games) {
        this.games = games;
    }

    public List<GameResponse> findByDate(LocalDate date) {
        return games.findByGameDateOrderByIdAsc(date).stream().map(GameResponse::from).toList();
    }

    public GameResponse findById(Long id) {
        return games.findWithTeamsById(id)
                .map(GameResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("Team", id));
    }
}
