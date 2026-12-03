package com.courtvision.statsapi.player;

import com.courtvision.statsapi.common.PageResponse;
import com.courtvision.statsapi.common.ResourceNotFoundException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class PlayerService {
    private final PlayerRepository players;

    public PlayerService(PlayerRepository players) {
        this.players = players;
    }

    public PageResponse<PlayerResponse> search(String query, Pageable pageable) {
        Page<Player> page = (query == null || query.isBlank())
                ? players.findAllBy(pageable)
                : players.search(query.trim(), pageable);
        return PageResponse.from(page, PlayerResponse::from);
    }

    public PlayerResponse findById(Long id) {
        return players.findWithTeamById(id)
                .map(PlayerResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("Team", id));
    }
}
