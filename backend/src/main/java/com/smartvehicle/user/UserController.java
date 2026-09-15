package com.smartvehicle.user;

import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@Component
public class UserController {

    private final List<User> users = new CopyOnWriteArrayList<>(List.of(
        new User("usr-1", "admin", "admin123", "Ravi Kumar (Admin)", "admin@fleetwise.in", User.Role.ADMIN, true, "2026-01-10"),
        new User("usr-2", "manager", "manager123", "Suresh Kumar (Manager)", "manager@fleetwise.in", User.Role.MANAGER, true, "2026-02-15"),
        new User("usr-3", "viewer", "viewer123", "Anita Roy (Viewer)", "viewer@fleetwise.in", User.Role.VIEWER, true, "2026-03-01")
    ));

    public List<User> getUsers() {
        return users;
    }

    public boolean changePassword(String userId, String oldPass, String newPass) {
        for (int i = 0; i < users.size(); i++) {
            User u = users.get(i);
            if (u.id().equalsIgnoreCase(userId) && u.password().equals(oldPass)) {
                users.set(i, new User(u.id(), u.username(), newPass, u.fullName(), u.email(), u.role(), u.active(), u.createdAt()));
                return true;
            }
        }
        return false;
    }

    @GetMapping
    public List<User> list() {
        return users;
    }

    @PostMapping
    public ResponseEntity<User> create(@RequestBody User request) {
        String newId = "usr-" + (users.size() + 1);
        User user = new User(
            newId,
            request.username(),
            request.password() != null ? request.password() : "password123",
            request.fullName() != null ? request.fullName() : request.username(),
            request.email() != null ? request.email() : request.username() + "@fleetwise.in",
            request.role() != null ? request.role() : User.Role.VIEWER,
            true,
            "2026-08-20"
        );
        users.add(user);
        return ResponseEntity.status(HttpStatus.CREATED).body(user);
    }

    @PutMapping("/{id}")
    public ResponseEntity<User> update(@PathVariable String id, @RequestBody User request) {
        for (int i = 0; i < users.size(); i++) {
            if (users.get(i).id().equalsIgnoreCase(id)) {
                User old = users.get(i);
                User updated = new User(
                    id,
                    request.username() != null ? request.username() : old.username(),
                    request.password() != null ? request.password() : old.password(),
                    request.fullName() != null ? request.fullName() : old.fullName(),
                    request.email() != null ? request.email() : old.email(),
                    request.role() != null ? request.role() : old.role(),
                    request.active(),
                    old.createdAt()
                );
                users.set(i, updated);
                return ResponseEntity.ok(updated);
            }
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        boolean removed = users.removeIf(u -> u.id().equalsIgnoreCase(id));
        return removed ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
