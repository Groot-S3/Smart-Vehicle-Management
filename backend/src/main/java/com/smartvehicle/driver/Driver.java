package com.smartvehicle.driver;

public record Driver(
    String id,
    String name,
    String email,
    String phone,
    String address,
    String licenseNumber,
    String licenseType,
    String licenseExpiry,
    String assignedVehicle,
    Availability availability,
    int experienceYears,
    Status status
) {
    public enum Availability {
        AVAILABLE, ASSIGNED, UNAVAILABLE
    }
    public enum Status {
        ACTIVE, ON_LEAVE, SUSPENDED
    }
}
