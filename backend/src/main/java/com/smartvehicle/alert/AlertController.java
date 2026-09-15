package com.smartvehicle.alert;

import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/alerts")
public class AlertController {

    private final List<AlertItem> alerts = new CopyOnWriteArrayList<>(List.of(
        new AlertItem("alt-1", AlertItem.Priority.CRITICAL, AlertItem.Category.INSURANCE_EXPIRY, "Commercial Insurance Expiring Soon", "Commercial Insurance policy for TN 38 AB 1234 expires in 10 days.", "TN 38 AB 1234", "2026-08-20", false),
        new AlertItem("alt-2", AlertItem.Priority.WARNING, AlertItem.Category.UPCOMING_SERVICE, "Scheduled Service Due Today", "Vehicle TN 09 CZ 7821 odometer reached 82,410 km periodic service interval.", "TN 09 CZ 7821", "2026-08-20", false),
        new AlertItem("alt-3", AlertItem.Priority.INFO, AlertItem.Category.DRIVER_LICENSE_EXPIRY, "Driver License Renewal Required", "Driver Arun Kumar's Heavy Commercial License expires in 18 days.", "Arun Kumar", "2026-08-19", false),
        new AlertItem("alt-4", AlertItem.Priority.WARNING, AlertItem.Category.ABNORMAL_FUEL, "Abnormal Fuel Consumption Detected", "TN 22 MN 4098 fuel efficiency dropped 47.9% below normal vehicle average (6.66 km/L vs 12.8 km/L).", "TN 22 MN 4098", "2026-08-18", false),
        new AlertItem("alt-5", AlertItem.Priority.CRITICAL, AlertItem.Category.OVERDUE_SERVICE, "Service Task Overdue", "Vehicle TN 45 CK 5510 Battery & AC Check scheduled for 2026-08-15 is overdue.", "TN 45 CK 5510", "2026-08-16", false),
        new AlertItem("alt-6", AlertItem.Priority.WARNING, AlertItem.Category.INACTIVE_VEHICLE, "Vehicle Long Inactive", "Vehicle TN 45 CK 5510 has been inactive for over 15 consecutive days.", "TN 45 CK 5510", "2026-08-17", false)
    ));

    @GetMapping
    public List<AlertItem> list() {
        return alerts;
    }

    @PostMapping("/{id}/resolve")
    public ResponseEntity<AlertItem> resolve(@PathVariable String id) {
        for (int i = 0; i < alerts.size(); i++) {
            if (alerts.get(i).id().equalsIgnoreCase(id)) {
                AlertItem old = alerts.get(i);
                AlertItem updated = new AlertItem(
                    old.id(), old.priority(), old.category(), old.title(), old.description(), old.target(), old.dateCreated(), true
                );
                alerts.set(i, updated);
                return ResponseEntity.ok(updated);
            }
        }
        return ResponseEntity.notFound().build();
    }
}
