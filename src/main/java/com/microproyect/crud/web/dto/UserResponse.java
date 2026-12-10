package com.microproyect.crud.web.dto;

import com.microproyect.crud.model.User;

/**
 * Datos devueltos al cliente. Nunca incluye la contrasena ni su hash.
 */
public record UserResponse(Long id, String name, String gmail) {

    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getName(), user.getGmail());
    }
}
