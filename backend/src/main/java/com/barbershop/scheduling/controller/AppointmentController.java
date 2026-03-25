package com.barbershop.scheduling.controller;

import com.barbershop.scheduling.dto.*;
import com.barbershop.scheduling.service.AppointmentService;
import com.barbershop.scheduling.service.AvailabilityService;
import com.barbershop.shared.dto.ApiResponse;
import com.barbershop.shared.dto.PageResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/appointments")
@RequiredArgsConstructor
public class AppointmentController {

    private final AppointmentService appointmentService;
    private final AvailabilityService availabilityService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'BARBER')")
    public ResponseEntity<ApiResponse<PageResponse<AppointmentResponse>>> getAllAppointments(
            @PageableDefault(size = 20) Pageable pageable) {
        Page<AppointmentResponse> page = appointmentService.getAllAppointments(pageable);
        return ResponseEntity.ok(ApiResponse.ok(PageResponse.from(page)));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'BARBER')")
    public ResponseEntity<ApiResponse<AppointmentResponse>> getAppointmentById(@PathVariable UUID id) {
        AppointmentResponse response = appointmentService.getAppointmentById(id);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'BARBER')")
    public ResponseEntity<ApiResponse<AppointmentResponse>> createAppointment(
            @Valid @RequestBody AppointmentRequest request) {
        AppointmentResponse response = appointmentService.createAppointment(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Agendamento criado com sucesso", response));
    }

    @PutMapping("/{id}/reschedule")
    @PreAuthorize("hasAnyRole('ADMIN', 'BARBER')")
    public ResponseEntity<ApiResponse<AppointmentResponse>> rescheduleAppointment(
            @PathVariable UUID id,
            @Valid @RequestBody RescheduleRequest request) {
        AppointmentResponse response = appointmentService.rescheduleAppointment(id, request);
        return ResponseEntity.ok(ApiResponse.ok("Agendamento reagendado com sucesso", response));
    }

    @PutMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('ADMIN', 'BARBER')")
    public ResponseEntity<ApiResponse<Void>> cancelAppointment(@PathVariable UUID id) {
        appointmentService.cancelAppointment(id);
        return ResponseEntity.ok(ApiResponse.ok("Agendamento cancelado com sucesso", null));
    }

    @PutMapping("/{id}/complete")
    @PreAuthorize("hasAnyRole('ADMIN', 'BARBER')")
    public ResponseEntity<ApiResponse<Void>> completeAppointment(@PathVariable UUID id) {
        appointmentService.completeAppointment(id);
        return ResponseEntity.ok(ApiResponse.ok("Agendamento concluído com sucesso", null));
    }

    @GetMapping("/barber/{barberId}/today")
    @PreAuthorize("hasAnyRole('ADMIN', 'BARBER')")
    public ResponseEntity<ApiResponse<List<AppointmentResponse>>> getTodayAppointments(
            @PathVariable UUID barberId) {
        List<AppointmentResponse> appointments =
                appointmentService.getAppointmentsByBarberAndDate(barberId, LocalDate.now());
        return ResponseEntity.ok(ApiResponse.ok(appointments));
    }

    @GetMapping("/availability")
    @PreAuthorize("hasAnyRole('ADMIN', 'BARBER')")
    public ResponseEntity<ApiResponse<AvailabilityResponse>> getAvailability(
            @RequestParam UUID barberId,
            @RequestParam LocalDate date) {
        List<TimeSlot> slots = availabilityService.getAvailableSlots(barberId, date);
        AvailabilityResponse response = AvailabilityResponse.builder()
                .date(date)
                .availableSlots(slots)
                .build();
        return ResponseEntity.ok(ApiResponse.ok(response));
    }
}
