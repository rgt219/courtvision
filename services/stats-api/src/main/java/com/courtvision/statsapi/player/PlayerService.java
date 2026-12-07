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

    public PageResponse<PlayerResponse> search(String query, Short season, Pageable pageable) {
        String q = query == null ? "" : query.trim();
        Page<Player> page;
        if (season != null) {
            page = players.searchInSeason(q, season, pageable);
        } else if (q.isEmpty()) {
            page = players.findAllBy(pageable);
        } else {
            page = players.search(q, pageable);
        }
        return PageResponse.from(page, PlayerResponse::from);
    }

    public PlayerResponse findById(Long id) {
        return players.findWithTeamById(id)
                .map(PlayerResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("Player", id));
    }
}
