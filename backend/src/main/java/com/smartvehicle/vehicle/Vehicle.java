package com.smartvehicle.vehicle;

public record Vehicle(
    String id,
    String number,
    String model,
    String type,
    String owner,
    String driver,
    Status status,
    double mileage,
    int fuelCapacity,
    String purchaseDate,
    String registrationDate,
    int odometer,
    String insuranceExpiry,
    String pucExpiry,
    String lastService,
    String nextService,
    String imageUrl,
    String geofenceZone,
    double latitude,
    double longitude
) {
    public enum Status {
        ACTIVE, MAINTENANCE, INACTIVE
    }
}
