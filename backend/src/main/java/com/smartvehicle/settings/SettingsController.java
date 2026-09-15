package com.smartvehicle.settings;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/settings")
public class SettingsController {

    private SystemSettings currentSettings = new SystemSettings(
        "Fleetwise Logistics Hub Pvt Ltd",
        30,
        10,
        30,
        20.0,
        true,
        true
    );

    @GetMapping
    public SystemSettings getSettings() {
        return currentSettings;
    }

    @PutMapping
    public ResponseEntity<SystemSettings> updateSettings(@RequestBody SystemSettings newSettings) {
        this.currentSettings = new SystemSettings(
            newSettings.companyName() != null ? newSettings.companyName() : currentSettings.companyName(),
            newSettings.alertThresholdDays() > 0 ? newSettings.alertThresholdDays() : currentSettings.alertThresholdDays(),
            newSettings.serviceReminderDays() > 0 ? newSettings.serviceReminderDays() : currentSettings.serviceReminderDays(),
            newSettings.documentReminderDays() > 0 ? newSettings.documentReminderDays() : currentSettings.documentReminderDays(),
            newSettings.fuelAnomalyThresholdPercent() > 0 ? newSettings.fuelAnomalyThresholdPercent() : currentSettings.fuelAnomalyThresholdPercent(),
            newSettings.enableGpsTracking(),
            newSettings.enableEmailAlerts()
        );
        return ResponseEntity.ok(this.currentSettings);
    }
}
