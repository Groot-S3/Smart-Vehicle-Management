package com.smartvehicle.dashboard;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    @GetMapping("/summary")
    public Summary summary() {
        return new Summary(
            25, 20, 3, 2,
            12, 4,
            45600, 28500,
            5, 7, 3,
            List.of(
                new ChartPoint("Active", 20),
                new ChartPoint("Maintenance", 3),
                new ChartPoint("Inactive", 2)
            ),
            List.of(
                new FuelDataPoint("Apr", 31000, 1100),
                new FuelDataPoint("May", 38000, 1250),
                new FuelDataPoint("Jun", 34000, 1180),
                new FuelDataPoint("Jul", 43000, 1340),
                new FuelDataPoint("Aug", 39000, 1280),
                new FuelDataPoint("Sep", 48000, 1450)
            ),
            List.of(
                new ChartPoint("Apr", 18000),
                new ChartPoint("May", 22000),
                new ChartPoint("Jun", 19500),
                new ChartPoint("Jul", 31000),
                new ChartPoint("Aug", 28500),
                new ChartPoint("Sep", 34000)
            )
        );
    }

    public record Summary(
        int totalVehicles,
        int activeVehicles,
        int maintenanceVehicles,
        int inactiveVehicles,
        int totalDrivers,
        int availableDrivers,
        int monthlyFuelExpense,
        int monthlyMaintenanceExpense,
        int upcomingServices,
        int expiringDocuments,
        int criticalAlerts,
        List<ChartPoint> vehicleStatusBreakdown,
        List<FuelDataPoint> fuelTrends,
        List<ChartPoint> maintenanceTrends
    ) {}

    public record ChartPoint(String label, int value) {}
    public record FuelDataPoint(String month, int amount, int liters) {}
}
