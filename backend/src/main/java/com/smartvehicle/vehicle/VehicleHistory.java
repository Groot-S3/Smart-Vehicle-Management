package com.smartvehicle.vehicle;

public record VehicleHistory(
    String id,
    String vehicleId,
    String timestamp,
    String type,
    String title,
    String description,
    String performedBy
) {}
