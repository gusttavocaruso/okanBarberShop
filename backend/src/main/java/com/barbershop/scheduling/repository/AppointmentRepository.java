package com.barbershop.scheduling.repository;

import com.barbershop.scheduling.entity.Appointment;
import com.barbershop.scheduling.entity.Appointment.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, UUID> {

    List<Appointment> findByBarberIdAndScheduledAtBetween(
            UUID barberId, LocalDateTime start, LocalDateTime end);

    List<Appointment> findByBarberIdAndScheduledAtBetweenAndStatusNot(
            UUID barberId, LocalDateTime start, LocalDateTime end, AppointmentStatus status);

    List<Appointment> findByClientId(UUID clientId);

    boolean existsByBarberIdAndScheduledAtBetweenAndStatusNot(
            UUID barberId, LocalDateTime start, LocalDateTime end, AppointmentStatus status);

    @Query("SELECT a FROM Appointment a " +
           "WHERE a.barber.id = :barberId " +
           "AND a.scheduledAt >= :startOfDay " +
           "AND a.scheduledAt < :endOfDay " +
           "AND a.status <> 'CANCELLED' " +
           "ORDER BY a.scheduledAt ASC")
    List<Appointment> findTodayAppointmentsByBarber(
            @Param("barberId") UUID barberId,
            @Param("startOfDay") LocalDateTime startOfDay,
            @Param("endOfDay") LocalDateTime endOfDay);

    @Query("SELECT COUNT(a) FROM Appointment a " +
           "WHERE a.barber.id = :barberId " +
           "AND a.scheduledAt >= :start " +
           "AND a.scheduledAt < :end " +
           "AND a.status = 'COMPLETED'")
    Long countCompletedByBarberAndPeriod(
            @Param("barberId") UUID barberId,
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end);

    @Query("SELECT COALESCE(SUM(a.price), 0) FROM Appointment a " +
           "WHERE a.barber.id = :barberId " +
           "AND a.scheduledAt >= :start " +
           "AND a.scheduledAt < :end " +
           "AND a.status = 'COMPLETED'")
    BigDecimal sumRevenueByBarberAndPeriod(
            @Param("barberId") UUID barberId,
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end);

    // --- Report queries ---

    @Query("SELECT COUNT(a) FROM Appointment a " +
           "WHERE a.barber.id = :barberId " +
           "AND a.scheduledAt >= :start " +
           "AND a.scheduledAt < :end")
    Long countByBarberAndPeriod(
            @Param("barberId") UUID barberId,
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end);

    @Query("SELECT a.status, COUNT(a) FROM Appointment a " +
           "WHERE a.barber.id = :barberId " +
           "AND a.scheduledAt >= :start " +
           "AND a.scheduledAt < :end " +
           "GROUP BY a.status")
    List<Object[]> countByBarberAndPeriodGroupByStatus(
            @Param("barberId") UUID barberId,
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end);

    @Query("SELECT a FROM Appointment a " +
           "WHERE a.barber.id = :barberId " +
           "AND a.scheduledAt >= :start " +
           "AND a.scheduledAt < :end " +
           "AND a.status = 'COMPLETED' " +
           "ORDER BY a.scheduledAt ASC")
    List<Appointment> findCompletedByBarberAndPeriod(
            @Param("barberId") UUID barberId,
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end);
}
