package com.smartvehicle.health;

import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/health")
public class HealthController {

    @GetMapping
    public Map<String, Object> health() {
        return Map.of(
            "status", "UP",
            "service", "Fleetwise Smart Vehicle API",
            "version", "0.1.0",
            "timestamp", System.currentTimeMillis()
        );
    }
}
