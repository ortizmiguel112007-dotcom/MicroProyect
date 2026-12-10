package com.microproyect.crud.service;

public class EmailDuplicadoException extends RuntimeException {

    public EmailDuplicadoException(String gmail) {
        super("El gmail '" + gmail + "' ya esta registrado.");
    }
}
