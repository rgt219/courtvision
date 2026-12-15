package com.courtvision.statsapi.home;

import com.courtvision.statsapi.game.GameResponse;

public record HomeGame(GameResponse game, TeamRecord homeRecord, TeamRecord visitorRecord) {
}
