package com.courtvision.statsapi.similar;

import com.courtvision.statsapi.common.ResourceNotFoundException;
import com.courtvision.statsapi.player.PlayerRepository;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class SimilarService {
    static final int MATCHES = 5;
    private final SimilarSeasons seasons;
    private final PlayerRepository players;

    public SimilarService(SimilarSeasons seasons, PlayerRepository players) {
        this.seasons = seasons;
        this.players = players;
    }

    public Similarity similar(Long playerId, int season) {
        if (!players.existsById(playerId)) {
            throw new ResourceNotFoundException("Player", playerId);
        }
        List<ScoredSeason> all = seasons.all();
        return all.stream()
                .filter(s -> s.profile().playerId() == playerId
                        && s.profile().season() == season)
                .findFirst()
                .map(target -> answer(SimilarSeason.of(target, 0),
                        SimilarMath.nearest(target, all, MATCHES)))
                .orElseGet(() -> answer(null, List.of()));
    }

    private static Similarity answer(SimilarSeason player, List<SimilarSeason> matches) {
        return new Similarity(SimilarStat.labels(), SimilarSeasons.MIN_GAMES,
                SimilarSeasons.MIN_MINUTES, player, matches);
    }
}