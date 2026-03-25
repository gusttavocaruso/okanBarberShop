package com.barbershop.scheduling.service;

import com.barbershop.barber.entity.Barber;
import com.barbershop.barber.repository.BarberRepository;
import com.barbershop.client.entity.Client;
import com.barbershop.client.repository.ClientRepository;
import com.barbershop.scheduling.dto.AppointmentRequest;
import com.barbershop.scheduling.dto.AppointmentResponse;
import com.barbershop.scheduling.dto.RescheduleRequest;
import com.barbershop.scheduling.entity.Appointment;
import com.barbershop.scheduling.entity.Appointment.AppointmentStatus;
import com.barbershop.scheduling.mapper.AppointmentMapper;
import com.barbershop.scheduling.repository.AppointmentRepository;
import com.barbershop.service.entity.ServiceEntity;
import com.barbershop.service.repository.ServiceRepository;
import com.barbershop.shared.exception.BusinessException;
import com.barbershop.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final BarberRepository barberRepository;
    private final ClientRepository clientRepository;
    private final ServiceRepository serviceRepository;
    private final AvailabilityService availabilityService;
    private final AppointmentMapper appointmentMapper;

    public AppointmentResponse createAppointment(AppointmentRequest request) {
        Barber barber = barberRepository.findById(request.getBarberId())
                .orElseThrow(() -> new ResourceNotFoundException("Barbeiro", request.getBarberId()));

        Client client = clientRepository.findById(request.getClientId())
                .orElseThrow(() -> new ResourceNotFoundException("Cliente", request.getClientId()));

        ServiceEntity service = serviceRepository.findById(request.getServiceId())
                .orElseThrow(() -> new ResourceNotFoundException("Serviço", request.getServiceId()));

        if (!availabilityService.isSlotAvailable(
                request.getBarberId(), request.getScheduledAt(), service.getDurationMinutes())) {
            throw new BusinessException("Horário indisponível para agendamento");
        }

        Appointment appointment = Appointment.builder()
                .barber(barber)
                .client(client)
                .service(service)
                .scheduledAt(request.getScheduledAt())
                .durationMinutes(service.getDurationMinutes())
                .price(service.getPrice())
                .status(AppointmentStatus.SCHEDULED)
                .notes(request.getNotes())
                .build();

        Appointment saved = appointmentRepository.save(appointment);
        return appointmentMapper.toResponse(saved);
    }

    public AppointmentResponse rescheduleAppointment(UUID id, RescheduleRequest request) {
        Appointment appointment = findAppointmentById(id);

        if (!availabilityService.isSlotAvailable(
                appointment.getBarber().getId(),
                request.getNewScheduledAt(),
                appointment.getDurationMinutes())) {
            throw new BusinessException("Novo horário indisponível para reagendamento");
        }

        appointment.setScheduledAt(request.getNewScheduledAt());
        Appointment saved = appointmentRepository.save(appointment);
        return appointmentMapper.toResponse(saved);
    }

    public void cancelAppointment(UUID id) {
        Appointment appointment = findAppointmentById(id);
        appointment.setStatus(AppointmentStatus.CANCELLED);
        appointmentRepository.save(appointment);
    }

    public void completeAppointment(UUID id) {
        Appointment appointment = findAppointmentById(id);
        appointment.setStatus(AppointmentStatus.COMPLETED);
        appointmentRepository.save(appointment);
    }

    @Transactional(readOnly = true)
    public AppointmentResponse getAppointmentById(UUID id) {
        Appointment appointment = findAppointmentById(id);
        return appointmentMapper.toResponse(appointment);
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> getAppointmentsByBarberAndDate(UUID barberId, LocalDate date) {
        LocalDateTime startOfDay = date.atTime(LocalTime.MIN);
        LocalDateTime endOfDay = date.atTime(LocalTime.MAX);

        List<Appointment> appointments = appointmentRepository
                .findTodayAppointmentsByBarber(barberId, startOfDay, endOfDay);

        return appointmentMapper.toResponseList(appointments);
    }

    @Transactional(readOnly = true)
    public Page<AppointmentResponse> getAllAppointments(Pageable pageable) {
        return appointmentRepository.findAll(pageable)
                .map(appointmentMapper::toResponse);
    }

    private Appointment findAppointmentById(UUID id) {
        return appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Agendamento", id));
    }
}
