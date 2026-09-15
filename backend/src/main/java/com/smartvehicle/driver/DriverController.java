package com.smartvehicle.driver;

import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/drivers")
public class DriverController {

    private final List<Driver> drivers = new CopyOnWriteArrayList<>(List.of(
        new Driver("d-1", "Arun Kumar", "arun.kumar@fleetwise.in", "+91 98765 43210", "12 Main St, Anna Nagar, Chennai", "DL-TN38-2018-0912", "Heavy Commercial", "2028-05-12", "TN 38 AB 1234", Driver.Availability.ASSIGNED, 7, Driver.Status.ACTIVE),
        new Driver("d-2", "Suresh Babu", "suresh.babu@fleetwise.in", "+91 98234 56789", "45 Park Rd, Guindy, Chennai", "DL-TN09-2015-7734", "Heavy Commercial", "2026-09-08", "TN 09 CZ 7821", Driver.Availability.ASSIGNED, 10, Driver.Status.ACTIVE),
        new Driver("d-3", "Priya S.", "priya.s@fleetwise.in", "+91 97112 34567", "78 Cross St, Tambaram, Chennai", "DL-TN22-2020-4109", "Light Motor Vehicle", "2029-11-20", "TN 22 MN 4098", Driver.Availability.ASSIGNED, 4, Driver.Status.ACTIVE),
        new Driver("d-4", "Rajesh V.", "rajesh.v@fleetwise.in", "+91 99554 12345", "89 Beach Rd, Velachery, Chennai", "DL-TN11-2017-8890", "Heavy Commercial", "2027-02-14", "TN 11 DX 9022", Driver.Availability.ASSIGNED, 8, Driver.Status.ON_LEAVE),
        new Driver("d-5", "Karthik R.", "karthik.r@fleetwise.in", "+91 96000 11223", "22 High St, Porur, Chennai", "DL-TN02-2021-3344", "Light Motor Vehicle", "2028-10-01", "Unassigned", Driver.Availability.AVAILABLE, 3, Driver.Status.ACTIVE)
    ));

    public List<Driver> getDrivers() {
        return drivers;
    }

    @GetMapping
    public List<Driver> list() {
        return drivers;
    }

    @PostMapping
    public ResponseEntity<Driver> create(@RequestBody Driver request) {
        String newId = "d-" + (drivers.size() + 1);
        Driver driver = new Driver(
            newId,
            request.name(),
            request.email() != null ? request.email() : request.name().toLowerCase().replace(" ", ".") + "@fleetwise.in",
            request.phone() != null ? request.phone() : "+91 90000 00000",
            request.address() != null ? request.address() : "Chennai Depot",
            request.licenseNumber() != null ? request.licenseNumber() : "DL-PENDING",
            request.licenseType() != null ? request.licenseType() : "Heavy Commercial",
            request.licenseExpiry() != null ? request.licenseExpiry() : "2028-01-01",
            request.assignedVehicle() != null ? request.assignedVehicle() : "Unassigned",
            request.assignedVehicle() != null && !request.assignedVehicle().equalsIgnoreCase("Unassigned") ? Driver.Availability.ASSIGNED : Driver.Availability.AVAILABLE,
            request.experienceYears() > 0 ? request.experienceYears() : 1,
            request.status() != null ? request.status() : Driver.Status.ACTIVE
        );
        drivers.add(0, driver);
        return ResponseEntity.status(HttpStatus.CREATED).body(driver);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Driver> update(@PathVariable String id, @RequestBody Driver request) {
        for (int i = 0; i < drivers.size(); i++) {
            if (drivers.get(i).id().equalsIgnoreCase(id)) {
                Driver old = drivers.get(i);
                Driver updated = new Driver(
                    id,
                    request.name() != null ? request.name() : old.name(),
                    request.email() != null ? request.email() : old.email(),
                    request.phone() != null ? request.phone() : old.phone(),
                    request.address() != null ? request.address() : old.address(),
                    request.licenseNumber() != null ? request.licenseNumber() : old.licenseNumber(),
                    request.licenseType() != null ? request.licenseType() : old.licenseType(),
                    request.licenseExpiry() != null ? request.licenseExpiry() : old.licenseExpiry(),
                    request.assignedVehicle() != null ? request.assignedVehicle() : old.assignedVehicle(),
                    request.availability() != null ? request.availability() : old.availability(),
                    request.experienceYears() > 0 ? request.experienceYears() : old.experienceYears(),
                    request.status() != null ? request.status() : old.status()
                );
                drivers.set(i, updated);
                return ResponseEntity.ok(updated);
            }
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        boolean removed = drivers.removeIf(d -> d.id().equalsIgnoreCase(id));
        return removed ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
