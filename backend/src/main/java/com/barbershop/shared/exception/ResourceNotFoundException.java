package com.barbershop.shared.exception;

public class ResourceNotFoundException extends RuntimeException {

    public ResourceNotFoundException(String resource, Object id) {
        super(String.format("%s não encontrado(a) com id: %s", resource, id));
    }

    public ResourceNotFoundException(String message) {
        super(message);
    }
}
