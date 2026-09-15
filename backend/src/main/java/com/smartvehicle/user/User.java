package com.smartvehicle.user;

public record User(
    String id,
    String username,
    String password,
    String fullName,
    String email,
    Role role,
    boolean active,
    String createdAt
) {
    public enum Role {
        ADMIN, MANAGER, VIEWER
    }
}
