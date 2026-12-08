package com.trip.tripmanagement.provider.railway;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpTimeoutException;
import java.time.Duration;
import java.util.UUID;

@Component
public class RailwayApiClient {

    private static final Logger log = LoggerFactory.getLogger(RailwayApiClient.class);

    private final String baseUrl;
    private final String apiKey;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    public RailwayApiClient(
            @Value("${railway.base-url:https://api.irctc.dev}") String baseUrl,
            @Value("${railway.api-key:}") String apiKey,
            ObjectMapper objectMapper) {
        String cleanUrl = (baseUrl == null || baseUrl.isBlank()) ? "https://api.irctc.dev" : baseUrl.trim();
        if (cleanUrl.endsWith("/")) cleanUrl = cleanUrl.substring(0, cleanUrl.length() - 1);
        this.baseUrl = cleanUrl;
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(5))
                .build();
    }

    public boolean hasApiKey() {
        return !apiKey.isBlank();
    }

    public String getBaseUrl() {
        return baseUrl;
    }

    public JsonNode get(String pathAndQuery) {
        if (!hasApiKey()) {
            throw new RailwayApiException("AUTH_ERROR", 401, "Railway API key is not configured.");
        }
        String correlationId = UUID.randomUUID().toString().substring(0, 8);
        String url = baseUrl + pathAndQuery;
        int attempts = 0;
        while (true) {
            attempts++;
            try {
                HttpRequest request = HttpRequest.newBuilder()
                        .uri(URI.create(url))
                        .header("x-api-key", apiKey)
                        .header("Accept", "application/json")
                        .header("X-Request-Id", correlationId)
                        .timeout(Duration.ofSeconds(12))
                        .GET()
                        .build();

                HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
                int status = response.statusCode();
                if (status >= 200 && status < 300) {
                    return objectMapper.readTree(response.body());
                }
                if (status == 401 || status == 403) {
                    log.warn("[reqId={}] Railway API authentication failed with HTTP {}", correlationId, status);
                    throw new RailwayApiException("AUTH_ERROR", status, "Live train information is temporarily unavailable. Please try again later.");
                }
                if (status == 402) {
                    log.warn("[reqId={}] Railway API credits exhausted (HTTP 402)", correlationId);
                    throw new RailwayApiException("RATE_LIMITED", 402, "Live train information is temporarily unavailable due to provider quota. Please try again later.");
                }
                if (status == 429) {
                    log.warn("[reqId={}] Railway API rate limit exceeded", correlationId);
                    throw new RailwayApiException("RATE_LIMITED", 429, "Railway API rate limit exceeded. Please try again shortly.");
                }
                if (status == 400 || status == 404) {
                    throw new RailwayApiException("BAD_REQUEST", status, "Invalid station code, train number, or route.");
                }
                if ((status == 502 || status == 503 || status == 504) && attempts < 2) {
                    continue; // Safe 1x retry for idempotent GET
                }
                log.warn("[reqId={}] Railway API unavailable with HTTP {}", correlationId, status);
                throw new RailwayApiException("UNAVAILABLE", status, "Live railway information is temporarily unavailable. Please try again.");
            } catch (HttpTimeoutException ex) {
                if (attempts < 2) continue;
                log.warn("[reqId={}] Railway API request timed out", correlationId);
                throw new RailwayApiException("TIMEOUT", 504, "Live railway information timed out. Please try again.");
            } catch (RailwayApiException ex) {
                throw ex;
            } catch (Exception ex) {
                log.warn("[reqId={}] Railway API error: {}", correlationId, ex.getClass().getSimpleName());
                throw new RailwayApiException("UNAVAILABLE", 503, "Live railway information is temporarily unavailable. Please try again.");
            }
        }
    }
}
