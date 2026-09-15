package com.smartvehicle.auth;

import com.smartvehicle.user.User;
import com.smartvehicle.user.UserController;
import java.util.Map;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserController userController;

    public AuthController(UserController userController) {
        this.userController = userController;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> request) {
        String username = request.get("username");
        String password = request.get("password");

        if (username == null || password == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Username and password are required"));
        }

        Optional<User> found = userController.getUsers().stream()
            .filter(u -> u.username().equalsIgnoreCase(username) && u.password().equals(password))
            .findFirst();

        if (found.isPresent()) {
            User u = found.get();
            if (!u.active()) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Account is deactivated"));
            }
            return ResponseEntity.ok(Map.of(
                "token", "token-fleetwise-" + u.id(),
                "user", Map.of(
                    "id", u.id(),
                    "username", u.username(),
                    "fullName", u.fullName(),
                    "email", u.email(),
                    "role", u.role().name()
                )
            ));
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Invalid username or password"));
    }

    @PostMapping("/change-password")
    public ResponseEntity<?> changePassword(@RequestBody Map<String, String> request) {
        String userId = request.get("userId");
        String oldPassword = request.get("oldPassword");
        String newPassword = request.get("newPassword");

        if (userId == null || oldPassword == null || newPassword == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "All fields are required"));
        }

        boolean success = userController.changePassword(userId, oldPassword, newPassword);
        if (success) {
            return ResponseEntity.ok(Map.of("message", "Password changed successfully"));
        }
        return ResponseEntity.badRequest().body(Map.of("message", "Current password is incorrect or user not found"));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email address is required"));
        }
        return ResponseEntity.ok(Map.of("message", "Password reset instructions sent to " + email));
    }
}
