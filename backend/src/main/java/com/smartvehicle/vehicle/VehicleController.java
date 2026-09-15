package com.smartvehicle.vehicle;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/vehicles")
public class VehicleController {

    private final List<Vehicle> vehicles = new CopyOnWriteArrayList<>(List.of(
        new Vehicle("v-1", "TN 38 AB 1234", "Tata Prima 5530", "HEAVY_TRUCK", "Chennai Fleet LLC", "Arun Kumar", Vehicle.Status.ACTIVE, 8.4, 350, "2024-03-15", "2024-03-20", 124500, "2026-08-30", "2026-11-15", "2026-05-10", "2026-09-18", "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=600&auto=format&fit=crop", "Chennai Industrial Zone", 13.0827, 80.2707),
        new Vehicle("v-2", "TN 09 CZ 7821", "Ashok Leyland 2820", "HEAVY_TRUCK", "Chennai Fleet LLC", "Suresh Babu", Vehicle.Status.MAINTENANCE, 7.9, 300, "2023-08-10", "2023-08-15", 82410, "2027-01-20", "2026-08-25", "2026-04-12", "2026-08-20", "https://images.unsplash.com/photo-1586191582056-a36c507c088c?w=600&auto=format&fit=crop", "Guindy Logistics Hub", 13.0067, 80.2206),
        new Vehicle("v-3", "TN 22 MN 4098", "Mahindra Bolero", "UTILITY", "Southern Carriers", "Priya S.", Vehicle.Status.ACTIVE, 12.8, 60, "2025-01-05", "2025-01-10", 45200, "2026-12-10", "2027-02-14", "2026-07-28", "2026-10-02", "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=600&auto=format&fit=crop", "Tambaram Express Corridor", 12.9249, 80.1000),
        new Vehicle("v-4", "TN 45 CK 5510", "Tata Ace Gold", "LIGHT_VAN", "City Express", "Unassigned", Vehicle.Status.INACTIVE, 14.2, 30, "2025-05-12", "2025-05-18", 31050, "2026-08-10", "2026-08-05", "2026-02-11", "2026-08-21", "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=600&auto=format&fit=crop", "Koyambedu Terminal", 13.0694, 80.1948),
        new Vehicle("v-5", "TN 11 DX 9022", "Eicher Pro 2049", "HEAVY_TRUCK", "Southern Carriers", "Rajesh V.", Vehicle.Status.ACTIVE, 9.1, 190, "2024-09-01", "2024-09-08", 98300, "2027-03-30", "2027-01-15", "2026-06-05", "2026-11-15", "https://images.unsplash.com/photo-1563720223185-11003d516935?w=600&auto=format&fit=crop", "Sriperumbudur SEZ", 12.9667, 79.9500)
    ));

    private final List<VehicleHistory> historyLogs = new CopyOnWriteArrayList<>(List.of(
        new VehicleHistory("h-1", "v-1", "2024-03-15 10:00", "CREATED", "Vehicle Added to Fleet", "Tata Prima 5530 registered into Chennai Hub", "System Admin"),
        new VehicleHistory("h-2", "v-1", "2024-03-22 14:30", "DRIVER_ASSIGNED", "Driver Assigned", "Arun Kumar assigned as primary driver", "Ravi Kumar"),
        new VehicleHistory("h-3", "v-1", "2026-08-18 09:15", "FUEL_LOGGED", "Fuel Refuel Logged", "120 Liters filled at Indian Oil Koyambedu", "Arun Kumar"),
        new VehicleHistory("h-4", "v-2", "2026-08-20 08:00", "MAINTENANCE", "Scheduled Service Started", "Engine Overhaul & Periodic Service initiated at TVS Auto", "Suresh Babu"),
        new VehicleHistory("h-5", "v-3", "2026-07-28 16:45", "MAINTENANCE", "Wheel Alignment Completed", "Completed routine service at Apollo Tyres", "Priya S.")
    ));

    public List<Vehicle> getVehicles() {
        return vehicles;
    }

    @GetMapping
    public List<Vehicle> list() {
        return vehicles;
    }

    @GetMapping("/{id}")
    public ResponseEntity<Vehicle> getById(@PathVariable String id) {
        return vehicles.stream()
            .filter(v -> v.id().equalsIgnoreCase(id) || v.number().equalsIgnoreCase(id))
            .findFirst()
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/history")
    public List<VehicleHistory> getHistory(@PathVariable String id) {
        return historyLogs.stream()
            .filter(h -> h.vehicleId().equalsIgnoreCase(id) || vehicles.stream().anyMatch(v -> v.id().equalsIgnoreCase(id) && v.id().equalsIgnoreCase(h.vehicleId())))
            .toList();
    }

    @PostMapping
    public ResponseEntity<Vehicle> create(@RequestBody Vehicle request) {
        String newId = "v-" + (vehicles.size() + 1);
        Vehicle vehicle = new Vehicle(
            newId,
            request.number(),
            request.model(),
            request.type() != null ? request.type() : "UTILITY",
            request.owner() != null ? request.owner() : "Fleetwise Logistics",
            request.driver() != null ? request.driver() : "Unassigned",
            request.status() != null ? request.status() : Vehicle.Status.ACTIVE,
            request.mileage() > 0 ? request.mileage() : 10.0,
            request.fuelCapacity() > 0 ? request.fuelCapacity() : 100,
            request.purchaseDate() != null ? request.purchaseDate() : "2026-01-01",
            request.registrationDate() != null ? request.registrationDate() : "2026-01-05",
            request.odometer() > 0 ? request.odometer() : 1000,
            request.insuranceExpiry() != null ? request.insuranceExpiry() : "2027-01-01",
            request.pucExpiry() != null ? request.pucExpiry() : "2027-01-01",
            request.lastService() != null ? request.lastService() : "2026-06-01",
            request.nextService() != null ? request.nextService() : "2026-12-01",
            request.imageUrl() != null && !request.imageUrl().isBlank() ? request.imageUrl() : "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=600&auto=format&fit=crop",
            request.geofenceZone() != null ? request.geofenceZone() : "Chennai Industrial Zone",
            13.0827,
            80.2707
        );
        vehicles.add(0, vehicle);
        historyLogs.add(0, new VehicleHistory("h-" + (historyLogs.size() + 1), newId, "2026-08-20 14:45", "CREATED", "Vehicle Added", "Registration " + vehicle.number() + " created in system", "Admin"));
        return ResponseEntity.status(HttpStatus.CREATED).body(vehicle);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Vehicle> update(@PathVariable String id, @RequestBody Vehicle request) {
        for (int i = 0; i < vehicles.size(); i++) {
            if (vehicles.get(i).id().equalsIgnoreCase(id)) {
                Vehicle old = vehicles.get(i);
                Vehicle updated = new Vehicle(
                    id,
                    request.number() != null ? request.number() : old.number(),
                    request.model() != null ? request.model() : old.model(),
                    request.type() != null ? request.type() : old.type(),
                    request.owner() != null ? request.owner() : old.owner(),
                    request.driver() != null ? request.driver() : old.driver(),
                    request.status() != null ? request.status() : old.status(),
                    request.mileage() > 0 ? request.mileage() : old.mileage(),
                    request.fuelCapacity() > 0 ? request.fuelCapacity() : old.fuelCapacity(),
                    request.purchaseDate() != null ? request.purchaseDate() : old.purchaseDate(),
                    request.registrationDate() != null ? request.registrationDate() : old.registrationDate(),
                    request.odometer() > 0 ? request.odometer() : old.odometer(),
                    request.insuranceExpiry() != null ? request.insuranceExpiry() : old.insuranceExpiry(),
                    request.pucExpiry() != null ? request.pucExpiry() : old.pucExpiry(),
                    request.lastService() != null ? request.lastService() : old.lastService(),
                    request.nextService() != null ? request.nextService() : old.nextService(),
                    request.imageUrl() != null ? request.imageUrl() : old.imageUrl(),
                    request.geofenceZone() != null ? request.geofenceZone() : old.geofenceZone(),
                    old.latitude(),
                    old.longitude()
                );
                vehicles.set(i, updated);
                historyLogs.add(0, new VehicleHistory("h-" + (historyLogs.size() + 1), id, "2026-08-20 14:45", "UPDATED", "Vehicle Specifications Updated", "Updated status / driver details", "Admin"));
                return ResponseEntity.ok(updated);
            }
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        boolean removed = vehicles.removeIf(v -> v.id().equalsIgnoreCase(id));
        return removed ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
