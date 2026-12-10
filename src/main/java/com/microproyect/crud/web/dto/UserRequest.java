package com.microproyect.crud.web.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Datos recibidos al crear o editar un usuario.
 * La contrasena acepta vacio en la edicion (significa "no cambiar").
 */
public record UserRequest(

        @NotBlank(message = "El nombre es obligatorio.")
        @Size(max = 100, message = "El nombre no puede superar los 100 caracteres.")
        String name,

        @NotBlank(message = "El gmail es obligatorio.")
        @Email(message = "El gmail no tiene un formato valido.")
        @Size(max = 150, message = "El gmail no puede superar los 150 caracteres.")
        String gmail,

        @Pattern(regexp = "^$|^.{8,72}$",
                message = "La contrasena debe tener entre 8 y 72 caracteres.")
        String password
) {
}
