package com.courtvision.statsapi.home;

import java.time.LocalDate;
import java.util.List;

public record GameNight(LocalDate date, List<HomeGame> games) {
}
