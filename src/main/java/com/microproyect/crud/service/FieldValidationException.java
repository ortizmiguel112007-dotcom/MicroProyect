package com.microproyect.crud.service;

import java.util.Map;

/**
 * Error de validacion detectado en la capa de servicio (por ejemplo,
 * contrasena vacia al crear un usuario).
 */
public class FieldValidationException extends RuntimeException {

    private final Map<String, String> errors;

    public FieldValidationException(Map<String, String> errors) {
        super("Hay campos invalidos.");
        this.errors = errors;
    }

    public Map<String, String> getErrors() {
        return errors;
    }
}
