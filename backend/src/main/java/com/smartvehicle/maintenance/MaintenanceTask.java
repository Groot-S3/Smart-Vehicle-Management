package com.smartvehicle.maintenance;

public record MaintenanceTask(
    String id,
    String vehicleNumber,
    ServiceCategory category,
    String serviceType,
    String scheduledDate,
    int odometerReading,
    double cost,
    Status status,
    String vendor,
    String serviceCenter,
    String notes
) {
    public enum ServiceCategory {
        GENERAL_SERVICE, OIL_CHANGE, BRAKE_SERVICE, TYRE_CHANGE, BATTERY_CHECK, ENGINE_OVERHAUL, AC_SERVICE, OTHER
    }
    public enum Status {
        SCHEDULED, IN_PROGRESS, COMPLETED, OVERDUE
    }
}
