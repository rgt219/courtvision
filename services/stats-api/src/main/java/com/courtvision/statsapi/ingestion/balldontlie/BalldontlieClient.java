package com.courtvision.statsapi.ingestion.balldontlie;

import java.util.List;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriBuilder;

import java.util.concurrent.TimeUnit;
import java.util.function.Supplier;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;

@Component
public class BalldontlieClient {

    private final RestClient restClient;
    private final RateLimiter rateLimiter;
    private static final Logger log = LoggerFactory.getLogger(BalldontlieClient.class);
    private static final int MAX_RETRIES = 3;

    public BalldontlieClient(BalldontlieProperties properties) {
        this.restClient = RestClient.builder()
                .baseUrl(properties.baseUrl())
                .defaultHeader("Authorization", properties.apiKey())
                .build();
        this.rateLimiter = new RateLimiter(properties.requestsPerMinute());
    }

    public List<TeamDto> fetchTeams() {
        return withRetry(() -> restClient.get()
                .uri("/v1/teams")
                .retrieve()
                .body(new ParameterizedTypeReference<ApiResponse<TeamDto>>() {
                }))
                .data();
    }

    public ApiResponse<PlayerDto> fetchPlayersPage(Integer cursor) {
        return withRetry(() -> restClient.get()
                .uri(builder -> {
                    builder.path("/v1/players").queryParam("per_page", 100);
                    if (cursor != null) {
                        builder.queryParam("cursor", cursor);
                    }
                    return builder.build();
                })
                .retrieve()
                .body(new ParameterizedTypeReference<ApiResponse<PlayerDto>>() {
                }));
    }

    public ApiResponse<GameDto> fetchGamesPage(int season, DateRange dates, Integer cursor) {
        return withRetry(() -> restClient.get()
                .uri(builder -> {
                    builder.path("/v1/games")
                            .queryParam("seasons[]", season)
                            .queryParam("per_page", 100);
                    addDates(builder, dates);
                    if (cursor != null) {
                        builder.queryParam("cursor", cursor);
                    }
                    return builder.build();
                })
                .retrieve()
                .body(new ParameterizedTypeReference<ApiResponse<GameDto>>() {
                }));
    }

    public ApiResponse<StatDto> fetchStatsPage(int season, DateRange dates, Integer cursor) {
        return withRetry(() -> restClient.get()
                .uri(builder -> {
                    builder.path("/v1/stats")
                            .queryParam("seasons[]", season)
                            .queryParam("per_page", 100);
                    addDates(builder, dates);

                    if (cursor != null) {
                        builder.queryParam("cursor", cursor);
                    }
                    return builder.build();
                })
                .retrieve()
                .body(new ParameterizedTypeReference<ApiResponse<StatDto>>() {
                }));
    }

    /** Every play of one game, in order (2025-26 onward). No pages: one request. */
    public List<PlayDto> fetchPlays(int gameExternalId) {
        return withRetry(() -> restClient.get()
                .uri(builder -> builder.path("/nba/v1/plays")
                        .queryParam("game_id", gameExternalId)
                        .build())
                .retrieve()
                .body(new ParameterizedTypeReference<ApiResponse<PlayDto>>() {
                }))
                .data();
    }

    /** One page of a finished game's shots; follow meta.next_cursor for the rest. */
    public ApiResponse<ShotDto> fetchShotsPage(int gameExternalId, Integer cursor) {
        return withRetry(() -> restClient.get()
                .uri(builder -> {
                    builder.path("/nba/v1/shot_charts")
                            .queryParam("game_ids[]", gameExternalId)
                            .queryParam("per_page", 100);
                    if (cursor != null) {
                        builder.queryParam("cursor", cursor);
                    }
                    return builder.build();
                })
                .retrieve()
                .body(new ParameterizedTypeReference<ApiResponse<ShotDto>>() {
                }));
    }

    /** The home team's win probability through one game. No pages: one request. */
    public List<WinProbabilityDto> fetchWinProbabilities(int gameExternalId) {
        return withRetry(() -> restClient.get()
                .uri(builder -> builder.path("/nba/v1/win_probabilities")
                        .queryParam("game_id", gameExternalId)
                        .build())
                .retrieve()
                .body(new ParameterizedTypeReference<ApiResponse<WinProbabilityDto>>() {
                }))
                .data();
    }

    /** One page of a game's advanced stats, one line a player; period 0: the whole game. */
    public ApiResponse<AdvancedStatDto> fetchAdvancedStatsPage(int gameExternalId,
            Integer cursor) {
        return withRetry(() -> restClient.get()
                .uri(builder -> {
                    builder.path("/nba/v2/stats/advanced")
                            .queryParam("game_ids[]", gameExternalId)
                            .queryParam("period", 0)
                            .queryParam("per_page", 100);
                    if (cursor != null) {
                        builder.queryParam("cursor", cursor);
                    }
                    return builder.build();
                })
                .retrieve()
                .body(new ParameterizedTypeReference<ApiResponse<AdvancedStatDto>>() {
                }));
    }

    private <T> T withRetry(Supplier<T> request) {
        int attempt = 0;
        while (true) {
            rateLimiter.acquire();
            try {
                return request.get();
            } catch (HttpClientErrorException.TooManyRequests e) {
                attempt++;
                if (attempt > MAX_RETRIES) {
                    throw e;
                }
                long waitSeconds = retryAfterSeconds(e, attempt);
                log.warn("balldontlie returned 429 (retry {}/{}); waiting {} s", attempt, MAX_RETRIES, waitSeconds);
                sleepSeconds(waitSeconds);
            } catch (HttpServerErrorException | ResourceAccessException e) {
                attempt++;
                if (attempt > MAX_RETRIES) {
                    throw e;
                }
                long waitSeconds = 30L * attempt;
                log.warn("balldontlie failed: {} (retry {}/{}); waiting {} s",
                        e.getMessage(), attempt, MAX_RETRIES, waitSeconds);
            }
        }
    }

    private static long retryAfterSeconds(HttpClientErrorException e, int attempt) {
        String header = e.getResponseHeaders() == null ? null : e.getResponseHeaders().getFirst("Retry-After");
        if (header != null) {
            try {
                return Long.parseLong(header.trim());
            } catch (NumberFormatException ignored) {
                // not a number of seconds; fall back to our own backoff
            }
        }
        return 30L * attempt;
    }

    private static void sleepSeconds(long seconds) {
        try {
            TimeUnit.SECONDS.sleep(seconds);
        } catch (InterruptedException ie) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Interrupted while backing off", ie);
        }
    }

    private static void addDates(UriBuilder builder, DateRange dates) {
        if (dates.start() != null) {
            builder.queryParam("start_date", dates.start());
        }
        if (dates.end() != null) {
            builder.queryParam("end_date", dates.end());
        }
    }
}