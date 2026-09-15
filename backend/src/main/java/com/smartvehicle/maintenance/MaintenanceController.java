package com.smartvehicle.maintenance;

import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/maintenance")
public class MaintenanceController {

    private final List<MaintenanceTask> tasks = new CopyOnWriteArrayList<>(List.of(
        new MaintenanceTask("m-1", "TN 09 CZ 7821", MaintenanceTask.ServiceCategory.ENGINE_OVERHAUL, "Engine Overhaul & Major Service", "2026-08-20", 82410, 14500.0, MaintenanceTask.Status.IN_PROGRESS, "TVS Auto Works", "Guindy Industrial Service Depot", "Scheduled 80k km periodic maintenance"),
        new MaintenanceTask("m-2", "TN 38 AB 1234", MaintenanceTask.ServiceCategory.BRAKE_SERVICE, "Front & Rear Brake Pad Replacement", "2026-09-18", 124500, 8200.0, MaintenanceTask.Status.SCHEDULED, "Tata Motors Authorized", "Ambattur Authorized Service", "Brake pad inspection"),
        new MaintenanceTask("m-3", "TN 22 MN 4098", MaintenanceTask.ServiceCategory.TYRE_CHANGE, "Wheel Alignment & Balancing", "2026-07-28", 45200, 2800.0, MaintenanceTask.Status.COMPLETED, "Apollo Tyres Service", "Tambaram Apollo Outlet", "Routine wheel balancing"),
        new MaintenanceTask("m-4", "TN 45 CK 5510", MaintenanceTask.ServiceCategory.BATTERY_CHECK, "Battery Voltage & AC System Service", "2026-08-15", 31050, 3500.0, MaintenanceTask.Status.OVERDUE, "Bosch Car Service", "Koyambedu Bosch Center", "Battery voltage drop below 11.5V")
    ));

    public List<MaintenanceTask> getTasks() {
        return tasks;
    }

    @GetMapping
    public List<MaintenanceTask> list() {
        return tasks;
    }

    @PostMapping
    public ResponseEntity<MaintenanceTask> create(@RequestBody MaintenanceTask request) {
        String newId = "m-" + (tasks.size() + 1);
        MaintenanceTask task = new MaintenanceTask(
            newId,
            request.vehicleNumber(),
            request.category() != null ? request.category() : MaintenanceTask.ServiceCategory.GENERAL_SERVICE,
            request.serviceType() != null ? request.serviceType() : "General Maintenance",
            request.scheduledDate() != null ? request.scheduledDate() : "2026-08-25",
            request.odometerReading() > 0 ? request.odometerReading() : 50000,
            request.cost() > 0 ? request.cost() : 5000.0,
            request.status() != null ? request.status() : MaintenanceTask.Status.SCHEDULED,
            request.vendor() != null ? request.vendor() : "Authorized Fleet Care",
            request.serviceCenter() != null ? request.serviceCenter() : "Central Service Station",
            request.notes() != null ? request.notes() : "Routine service"
        );
        tasks.add(0, task);
        return ResponseEntity.status(HttpStatus.CREATED).body(task);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<MaintenanceTask> updateStatus(@PathVariable String id, @RequestParam MaintenanceTask.Status status) {
        for (int i = 0; i < tasks.size(); i++) {
            if (tasks.get(i).id().equalsIgnoreCase(id)) {
                MaintenanceTask old = tasks.get(i);
                MaintenanceTask updated = new MaintenanceTask(
                    old.id(), old.vehicleNumber(), old.category(), old.serviceType(), old.scheduledDate(), old.odometerReading(), old.cost(), status, old.vendor(), old.serviceCenter(), old.notes()
                );
                tasks.set(i, updated);
                return ResponseEntity.ok(updated);
            }
        }
        return ResponseEntity.notFound().build();
    }
}
