package com.barbershop.shared.util;

import com.barbershop.shared.exception.BusinessException;

import java.util.Collection;
import java.util.UUID;

public final class ValidationUtils {

    private ValidationUtils() {}

    public static void requireNonNull(Object value, String fieldName) {
        if (value == null) {
            throw new BusinessException(fieldName + " não pode ser nulo");
        }
    }

    public static void requireNonBlank(String value, String fieldName) {
        if (value == null || value.isBlank()) {
            throw new BusinessException(fieldName + " não pode ser vazio");
        }
    }

    public static void requirePositive(Number value, String fieldName) {
        if (value == null || value.doubleValue() <= 0) {
            throw new BusinessException(fieldName + " deve ser positivo");
        }
    }

    public static void requireNotEmpty(Collection<?> collection, String fieldName) {
        if (collection == null || collection.isEmpty()) {
            throw new BusinessException(fieldName + " não pode ser vazio");
        }
    }

    public static boolean isValidEmail(String email) {
        return email != null && email.matches("^[\\w.-]+@[\\w.-]+\\.[a-zA-Z]{2,}$");
    }

    public static boolean isValidPhone(String phone) {
        return phone != null && phone.matches("^\\+?[0-9\\s()-]{8,20}$");
    }

    public static UUID parseUUID(String value, String fieldName) {
        try {
            return UUID.fromString(value);
        } catch (IllegalArgumentException e) {
            throw new BusinessException(fieldName + " possui UUID inválido: " + value);
        }
    }
}
