package com.barbershop.scheduling.controller;

import com.barbershop.barber.entity.Barber;
import com.barbershop.barber.repository.BarberRepository;
import com.barbershop.client.entity.Client;
import com.barbershop.client.repository.ClientRepository;
import com.barbershop.scheduling.dto.*;
import com.barbershop.scheduling.service.AppointmentService;
import com.barbershop.scheduling.service.AvailabilityService;
import com.barbershop.service.entity.ServiceEntity;
import com.barbershop.service.repository.ServiceRepository;
import com.barbershop.shared.dto.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicBookingController {

    private final BarberRepository barberRepository;
    private final ServiceRepository serviceRepository;
    private final ClientRepository clientRepository;
    private final AvailabilityService availabilityService;
    private final AppointmentService appointmentService;

    @GetMapping("/barbers")
    public ResponseEntity<ApiResponse<List<BarberInfo>>> getActiveBarbers() {
        List<BarberInfo> barbers = barberRepository.findByActiveTrue().stream()
                .map(b -> BarberInfo.builder()
                        .id(b.getId())
                        .name(b.getUser() != null ? b.getUser().getName() : null)
                        .phone(b.getPhone())
                        .specialties(b.getSpecialties())
                        .build())
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.ok(barbers));
    }

    @GetMapping("/services")
    public ResponseEntity<ApiResponse<List<ServiceInfo>>> getActiveServices() {
        List<ServiceInfo> services = serviceRepository.findByActiveTrue().stream()
                .map(s -> ServiceInfo.builder()
                        .id(s.getId())
                        .name(s.getName())
                        .description(s.getDescription())
                        .durationMinutes(s.getDurationMinutes())
                        .price(s.getPrice())
                        .build())
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.ok(services));
    }

    @GetMapping("/availability")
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

    @PostMapping("/book")
    public ResponseEntity<ApiResponse<AppointmentResponse>> createPublicBooking(
            @Valid @RequestBody PublicBookingRequest request) {

        // Buscar ou criar cliente por telefone
        Client client = clientRepository.findByPhone(request.getClientPhone())
                .orElseGet(() -> clientRepository.save(
                        Client.builder()
                                .name(request.getClientName())
                                .phone(request.getClientPhone())
                                .email(request.getClientEmail())
                                .build()
                ));

        // Criar agendamento via service
        AppointmentRequest appointmentRequest = AppointmentRequest.builder()
                .barberId(request.getBarberId())
                .clientId(client.getId())
                .serviceId(request.getServiceId())
                .scheduledAt(request.getScheduledAt())
                .notes(request.getNotes())
                .build();

        AppointmentResponse response = appointmentService.createAppointment(appointmentRequest);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Agendamento realizado com sucesso!", response));
    }

    // Inner DTOs for public endpoints
    @lombok.Data
    @lombok.Builder
    @lombok.NoArgsConstructor
    @lombok.AllArgsConstructor
    public static class BarberInfo {
        private UUID id;
        private String name;
        private String phone;
        private String specialties;
    }

    @lombok.Data
    @lombok.Builder
    @lombok.NoArgsConstructor
    @lombok.AllArgsConstructor
    public static class ServiceInfo {
        private UUID id;
        private String name;
        private String description;
        private Integer durationMinutes;
        private java.math.BigDecimal price;
    }
}
