package com.courtvision.statsapi.player;

import com.courtvision.statsapi.common.PageResponse;
import com.courtvision.statsapi.common.ResourceNotFoundException;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class PlayerService {
    private final PlayerRepository players;
    private final PlayerFinder finder;

    public PlayerService(PlayerRepository players, PlayerFinder finder) {
        this.players = players;
        this.finder = finder;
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

    /** The search box: every season, the most recent players first. */
    public List<PlayerMatch> find(String text, int limit) {
        return finder.find(text, limit);
    }

    public PlayerResponse findById(Long id) {
        return players.findWithTeamById(id)
                .map(PlayerResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("Player", id));
    }
}
