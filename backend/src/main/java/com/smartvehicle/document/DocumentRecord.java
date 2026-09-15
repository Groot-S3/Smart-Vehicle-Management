package com.smartvehicle.document;

public record DocumentRecord(
    String id,
    String title,
    String vehicleNumber,
    Type docType,
    String documentNumber,
    String issueDate,
    String expiryDate,
    Status status,
    String fileUrl
) {
    public enum Type {
        RC, INSURANCE, PUC_CERTIFICATE, FITNESS_CERTIFICATE, PERMIT, DRIVER_LICENSE
    }
    public enum Status {
        VALID, EXPIRING_SOON, EXPIRED
    }
}
