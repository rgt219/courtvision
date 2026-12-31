package com.courtvision.statsapi.trending;

import java.time.LocalDate;
import java.util.List;

public record Trending(LocalDate from, LocalDate to, List<TrendingPlayer> players) {

}
