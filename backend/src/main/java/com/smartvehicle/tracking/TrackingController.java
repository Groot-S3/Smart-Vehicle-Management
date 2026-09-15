package com.smartvehicle.tracking;

import java.util.Collections;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tracking")
public class TrackingController {

    @GetMapping
    public List<VehicleTracking> list() {
        return Collections.emptyList();
    }

    @GetMapping("/status")
    public Map<String, Object> status() {
        return Map.of(
            "hardwareStatus", "STANDBY",
            "gpsAdapterConnected", false,
            "message", "GPS Hardware Integration Not Configured. Connect an OBD-II Telematics adapter or configure Webhook API to stream live GPS telemetry.",
            "activeGeofenceZones", 0,
            "trackedVehicles", 0,
            "geofenceViolations", 0
        );
    }
}
