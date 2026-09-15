package com.smartvehicle.tracking;

public record VehicleTracking(
    String id,
    String vehicleNumber,
    String model,
    String driver,
    double latitude,
    double longitude,
    String locationName,
    int speedKmH,
    boolean isGpsConnected,
    String geofenceZone,
    boolean insideGeofence,
    String lastUpdated
) {}
