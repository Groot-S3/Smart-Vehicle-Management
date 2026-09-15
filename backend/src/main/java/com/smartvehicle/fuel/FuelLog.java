package com.smartvehicle.fuel;

public record FuelLog(
    String id,
    String vehicleNumber,
    String date,
    FuelType fuelType,
    double liters,
    double pricePerLitre,
    double cost,
    int previousOdometer,
    int odometer,
    double distanceTravelled,
    double mileage,
    double normalAverageMileage,
    String station,
    boolean anomaly,
    double anomalyPercentage
) {
    public enum FuelType {
        DIESEL, PETROL, CNG, EV
    }
}
