package com.smartvehicle.settings;

public record SystemSettings(
    String companyName,
    int alertThresholdDays,
    int serviceReminderDays,
    int documentReminderDays,
    double fuelAnomalyThresholdPercent,
    boolean enableGpsTracking,
    boolean enableEmailAlerts
) {}
