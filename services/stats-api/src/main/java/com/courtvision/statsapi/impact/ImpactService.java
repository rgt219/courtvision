package com.courtvision.statsapi.impact;

import com.courtvision.statsapi.common.ResourceNotFoundException;
import com.courtvision.statsapi.player.PlayerRepository;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class ImpactService {

    private final ImpactSeasons seasons;
    private final PlayerRepository players;

    public ImpactService(ImpactSeasons seasons, PlayerRepository players) {
        this.seasons = seasons;
        this.players = players;
    }

    public PlayerImpact player(Long playerId, int season) {
        if (!players.existsById(playerId)) {
            throw new ResourceNotFoundException("Player", playerId);
        }
        return seasons.forSeason(season).stream()
                .filter(impact -> impact.playerId() == playerId)
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException(season + " impact stats for player", playerId));
    }

    public List<PlayerImpact> leaders(ImpactMetric metric, int season, int minMinutes, int limit) {
        return seasons.forSeason(season).stream()
                .filter(impact -> impact.minutes() >= minMinutes)
                .sorted(Comparator.comparingDouble(metric::of).reversed())
                .limit(limit)
                .toList();
    }
}
