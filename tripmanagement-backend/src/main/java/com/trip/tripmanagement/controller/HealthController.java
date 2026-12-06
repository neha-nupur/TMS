package com.trip.tripmanagement.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
public class HealthController {

    private final JdbcTemplate jdbcTemplate;

    public HealthController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping("/")
    public ResponseEntity<Map<String, Object>> rootStatus() {
        return ResponseEntity.ok(buildStatus());
    }

    @GetMapping("/api/health")
    public ResponseEntity<Map<String, Object>> health() {
        return ResponseEntity.ok(buildStatus());
    }

    private Map<String, Object> buildStatus() {
        String dbStatus = "DISCONNECTED";
        try {
            Integer res = jdbcTemplate.queryForObject("SELECT 1", Integer.class);
            if (res != null && res == 1) {
                dbStatus = "CONNECTED";
            }
        } catch (Exception ignored) {
            dbStatus = "ERROR";
        }

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("application", "Voyager Backend");
        body.put("status", "CONNECTED".equals(dbStatus) ? "UP" : "DEGRADED");
        body.put("version", "1.0.0");
        body.put("database", dbStatus);
        body.put("timestamp", LocalDateTime.now().toString());
        return body;
    }
}
