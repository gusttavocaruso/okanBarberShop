package com.barbershop.scheduling.mapper;

import com.barbershop.scheduling.dto.AppointmentResponse;
import com.barbershop.scheduling.entity.Appointment;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface AppointmentMapper {

    @Mapping(target = "barber", expression = "java(mapBarber(appointment))")
    @Mapping(target = "client", expression = "java(mapClient(appointment))")
    @Mapping(target = "service", expression = "java(mapService(appointment))")
    @Mapping(target = "status", expression = "java(appointment.getStatus().name())")
    AppointmentResponse toResponse(Appointment appointment);

    List<AppointmentResponse> toResponseList(List<Appointment> appointments);

    default AppointmentResponse.BarberSummary mapBarber(Appointment appointment) {
        if (appointment.getBarber() == null) return null;
        return AppointmentResponse.BarberSummary.builder()
                .id(appointment.getBarber().getId())
                .name(appointment.getBarber().getUser() != null
                        ? appointment.getBarber().getUser().getName() : null)
                .phone(appointment.getBarber().getPhone())
                .build();
    }

    default AppointmentResponse.ClientSummary mapClient(Appointment appointment) {
        if (appointment.getClient() == null) return null;
        return AppointmentResponse.ClientSummary.builder()
                .id(appointment.getClient().getId())
                .name(appointment.getClient().getName())
                .phone(appointment.getClient().getPhone())
                .email(appointment.getClient().getEmail())
                .build();
    }

    default AppointmentResponse.ServiceSummary mapService(Appointment appointment) {
        if (appointment.getService() == null) return null;
        return AppointmentResponse.ServiceSummary.builder()
                .id(appointment.getService().getId())
                .name(appointment.getService().getName())
                .durationMinutes(appointment.getService().getDurationMinutes())
                .price(appointment.getService().getPrice())
                .build();
    }
}
