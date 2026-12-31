package com.courtvision.statsapi.stats;

import com.courtvision.statsapi.common.ResourceNotFoundException;
import com.courtvision.statsapi.player.PlayerRepository;
import com.courtvision.statsapi.team.TeamRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class StatsService {

    private final StatsQueries queries;
    private final TeamContextQueries context;
    private final PlayerRepository players;
    private final TeamRepository teams;

    public StatsService(StatsQueries queries, TeamContextQueries context, PlayerRepository players,
            TeamRepository teams) {
        this.queries = queries;
        this.context = context;
        this.players = players;
        this.teams = teams;
    }

    public SeasonAverages seasonAverages(Long playerId, int season) {
        requirePlayer(playerId);

        SeasonAverages averages = queries.seasonAverages(playerId, season);
        if (averages.gamesPlayed() == 0) {
            throw new ResourceNotFoundException(season + " regular-season averages for player", playerId);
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

    public PlayerAdvanced playerAdvanced(Long playerId, int season) {
        requirePlayer(playerId);
        PlayerAdvanced advanced = context.playerAdvanced(playerId, season);
        if (advanced.gamesPlayed() == 0) {
            throw new ResourceNotFoundException(season + " advanced stats for player", playerId);
        }
        return advanced;
    }

    public List<TeamRating> teamRatings(int season) {
        return context.teamRatings(season);
    }

    public List<TeamRanking> teamRankings(int season) {
        return context.teamRankings(season);
    }

    public List<TeamPlayerStats> teamPlayerStats(Long teamId, int season) {
        return queries.teamPlayerStats(teamId, season);
    }

    public HeadToHead vsTeam(Long playerId, Long teamId) {
        requirePlayer(playerId);
        if (!teams.existsById(teamId)) {
            throw new ResourceNotFoundException("Team", teamId);
        }
        return new HeadToHead(playerId, teamId,
                queries.vsTeamCareer(playerId, teamId),
                queries.vsTeamSeasons(playerId, teamId),
                queries.vsTeamGames(playerId, teamId));
    }

    public Career career(Long playerId) {
        requirePlayer(playerId);
        return new Career(playerId, queries.careerTotals(playerId),
                queries.careerSeasons(playerId), queries.careerTeams(playerId));
    }

    public List<SplitLine> splits(Long playerId, int season) {
        requirePlayer(playerId);
        return queries.splits(playerId, season);
    }

    private void requirePlayer(Long playerId) {
        if (!players.existsById(playerId)) {
            throw new ResourceNotFoundException("Player", playerId);
        }
    }

}
