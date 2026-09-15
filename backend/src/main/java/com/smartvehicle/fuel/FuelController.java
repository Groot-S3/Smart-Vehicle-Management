package com.smartvehicle.fuel;

import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/fuel")
public class FuelController {

    private final List<FuelLog> logs = new CopyOnWriteArrayList<>(List.of(
        new FuelLog("f-1", "TN 38 AB 1234", "2026-08-18", FuelLog.FuelType.DIESEL, 120.0, 95.0, 11400.0, 123492, 124500, 1008.0, 8.4, 8.5, "Indian Oil Koyambedu", false, 1.1),
        new FuelLog("f-2", "TN 09 CZ 7821", "2026-08-15", FuelLog.FuelType.DIESEL, 95.5, 95.0, 9072.5, 81345, 82100, 755.0, 7.9, 8.2, "HP Petrol Guindy", false, 3.6),
        new FuelLog("f-3", "TN 22 MN 4098", "2026-08-12", FuelLog.FuelType.PETROL, 42.0, 95.0, 3990.0, 44920, 45200, 280.0, 6.66, 12.8, "BPCL Tambaram", true, 47.9),
        new FuelLog("f-4", "TN 11 DX 9022", "2026-08-10", FuelLog.FuelType.DIESEL, 110.0, 95.0, 10450.0, 97100, 98100, 1000.0, 9.09, 9.1, "Shell Sriperumbudur", false, 0.1),
        new FuelLog("f-5", "TN 38 AB 1234", "2026-08-05", FuelLog.FuelType.DIESEL, 115.0, 93.0, 10695.0, 122600, 123600, 1000.0, 8.69, 8.5, "Indian Oil Koyambedu", false, 0.0)
    ));

    public List<FuelLog> getLogs() {
        return logs;
    }

    @GetMapping
    public List<FuelLog> list() {
        return logs;
    }

    @PostMapping
    public ResponseEntity<FuelLog> create(@RequestBody FuelLog request) {
        String newId = "f-" + (logs.size() + 1);
        double liters = request.liters() > 0 ? request.liters() : 50.0;
        double price = request.pricePerLitre() > 0 ? request.pricePerLitre() : 95.0;
        double totalCost = request.cost() > 0 ? request.cost() : (liters * price);
        int prevOdo = request.previousOdometer() > 0 ? request.previousOdometer() : Math.max(1000, request.odometer() - 400);
        int currentOdo = request.odometer() > prevOdo ? request.odometer() : (prevOdo + 400);
        double distance = currentOdo - prevOdo;
        double mileage = distance > 0 && liters > 0 ? Math.round((distance / liters) * 100.0) / 100.0 : 10.0;
        double normalAvg = request.normalAverageMileage() > 0 ? request.normalAverageMileage() : 12.0;

        double anomalyDrop = normalAvg > 0 ? ((normalAvg - mileage) / normalAvg) * 100.0 : 0;
        boolean isAnomaly = anomalyDrop >= 20.0 || request.anomaly();

        FuelLog log = new FuelLog(
            newId,
            request.vehicleNumber(),
            request.date() != null ? request.date() : "2026-08-20",
            request.fuelType() != null ? request.fuelType() : FuelLog.FuelType.DIESEL,
            liters,
            price,
            totalCost,
            prevOdo,
            currentOdo,
            distance,
            mileage,
            normalAvg,
            request.station() != null ? request.station() : "Express Fuel Hub",
            isAnomaly,
            Math.max(0, Math.round(anomalyDrop * 10.0) / 10.0)
        );
        logs.add(0, log);
        return ResponseEntity.status(HttpStatus.CREATED).body(log);
    }
}
