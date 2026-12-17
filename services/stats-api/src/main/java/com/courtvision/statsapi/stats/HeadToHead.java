package com.courtvision.statsapi.stats;

import java.util.List;

public record HeadToHead(
        long playerId, long teamId, VsTeamLine career,
        List<VsTeamLine> seasons, List<VsTeamGame> games) {
}
