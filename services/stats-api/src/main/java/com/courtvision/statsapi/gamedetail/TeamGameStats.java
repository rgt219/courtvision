package com.courtvision.statsapi.gamedetail;

public record TeamGameStats(
                String team, Integer pointsPaint, Integer pointsFastBreak,
                Integer pointsOffTurnovers, Integer pointsSecondChance) {
}
