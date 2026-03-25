package com.barbershop.shared.util;

import java.time.*;
import java.time.format.DateTimeFormatter;

public final class DateUtils {

    public static final ZoneId SAO_PAULO_ZONE = ZoneId.of("America/Sao_Paulo");
    public static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    public static final DateTimeFormatter DATE_TIME_FORMAT = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
    public static final DateTimeFormatter TIME_FORMAT = DateTimeFormatter.ofPattern("HH:mm");

    private DateUtils() {}

    public static LocalDateTime now() {
        return LocalDateTime.now(SAO_PAULO_ZONE);
    }

    public static LocalDate today() {
        return LocalDate.now(SAO_PAULO_ZONE);
    }

    public static LocalDateTime startOfDay(LocalDate date) {
        return date.atStartOfDay();
    }

    public static LocalDateTime endOfDay(LocalDate date) {
        return date.atTime(LocalTime.MAX);
    }

    public static LocalDateTime startOfWeek(LocalDate date) {
        return date.with(DayOfWeek.MONDAY).atStartOfDay();
    }

    public static LocalDateTime endOfWeek(LocalDate date) {
        return date.with(DayOfWeek.SUNDAY).atTime(LocalTime.MAX);
    }

    public static LocalDateTime startOfMonth(LocalDate date) {
        return date.withDayOfMonth(1).atStartOfDay();
    }

    public static LocalDateTime endOfMonth(LocalDate date) {
        return date.withDayOfMonth(date.lengthOfMonth()).atTime(LocalTime.MAX);
    }

    public static boolean isOverlapping(LocalDateTime start1, LocalDateTime end1,
                                         LocalDateTime start2, LocalDateTime end2) {
        return start1.isBefore(end2) && start2.isBefore(end1);
    }
}
