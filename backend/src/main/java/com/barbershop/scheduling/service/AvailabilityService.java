package com.barbershop.scheduling.service;

import com.barbershop.scheduling.dto.TimeSlot;
import com.barbershop.scheduling.entity.Appointment;
import com.barbershop.scheduling.entity.Appointment.AppointmentStatus;
import com.barbershop.scheduling.repository.AppointmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AvailabilityService {

    private static final LocalTime OPENING_TIME = LocalTime.of(9, 0);
    private static final LocalTime CLOSING_TIME = LocalTime.of(19, 0);
    private static final int SLOT_DURATION_MINUTES = 30;

    private final AppointmentRepository appointmentRepository;

    /**
     * Retorna os slots disponíveis para um barbeiro em uma data específica.
     */
    public List<TimeSlot> getAvailableSlots(UUID barberId, LocalDate date) {
        LocalDateTime startOfDay = date.atTime(OPENING_TIME);
        LocalDateTime endOfDay = date.atTime(CLOSING_TIME);

        List<Appointment> existingAppointments = appointmentRepository
                .findByBarberIdAndScheduledAtBetweenAndStatusNot(
                        barberId, startOfDay, endOfDay, AppointmentStatus.CANCELLED);

        List<TimeSlot> slots = new ArrayList<>();
        LocalTime currentTime = OPENING_TIME;

        while (currentTime.plusMinutes(SLOT_DURATION_MINUTES).compareTo(CLOSING_TIME) <= 0) {
            LocalTime slotEnd = currentTime.plusMinutes(SLOT_DURATION_MINUTES);
            boolean isAvailable = isSlotFree(currentTime, slotEnd, existingAppointments, date);

            slots.add(TimeSlot.builder()
                    .startTime(currentTime)
                    .endTime(slotEnd)
                    .available(isAvailable)
                    .build());

            currentTime = slotEnd;
        }

        return slots;
    }

    /**
     * Verifica se um horário específico está disponível para agendamento.
     */
    public boolean isSlotAvailable(UUID barberId, LocalDateTime scheduledAt, Integer durationMinutes) {
        LocalDateTime slotEnd = scheduledAt.plusMinutes(durationMinutes);

        return !appointmentRepository.existsByBarberIdAndScheduledAtBetweenAndStatusNot(
                barberId,
                scheduledAt.minusMinutes(durationMinutes - 1),
                slotEnd,
                AppointmentStatus.CANCELLED);
    }

    private boolean isSlotFree(LocalTime slotStart, LocalTime slotEnd,
                               List<Appointment> existingAppointments, LocalDate date) {
        LocalDateTime slotStartDt = date.atTime(slotStart);
        LocalDateTime slotEndDt = date.atTime(slotEnd);

        for (Appointment appt : existingAppointments) {
            LocalDateTime apptStart = appt.getScheduledAt();
            LocalDateTime apptEnd = apptStart.plusMinutes(appt.getDurationMinutes());

            // Verifica sobreposição
            if (slotStartDt.isBefore(apptEnd) && slotEndDt.isAfter(apptStart)) {
                return false;
            }
        }
        return true;
    }
}
