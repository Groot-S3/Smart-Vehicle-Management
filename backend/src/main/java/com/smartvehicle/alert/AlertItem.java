package com.smartvehicle.alert;

public record AlertItem(
    String id,
    Priority priority,
    Category category,
    String title,
    String description,
    String target,
    String dateCreated,
    boolean resolved
) {
    public enum Priority {
        CRITICAL, WARNING, INFO
    }
    public enum Category {
        INSURANCE_EXPIRY, PUC_EXPIRY, RC_EXPIRY, PERMIT_EXPIRY, DRIVER_LICENSE_EXPIRY, UPCOMING_SERVICE, OVERDUE_SERVICE, ABNORMAL_FUEL, INACTIVE_VEHICLE
    }
}
