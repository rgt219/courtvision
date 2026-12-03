package com.courtvision.statsapi.game;

import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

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
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Game " + id + " not found"));
    }
}
