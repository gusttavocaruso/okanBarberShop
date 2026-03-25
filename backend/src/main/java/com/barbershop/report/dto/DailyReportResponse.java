package com.barbershop.report.dto;

import com.barbershop.scheduling.entity.Appointment.AppointmentStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Map;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DailyReportResponse {

    private LocalDate date;
    private UUID barberId;
    private String barberName;
    private Long totalAppointments;
    private BigDecimal totalRevenue;
    private BigDecimal averageTicket;
    private Map<AppointmentStatus, Long> appointmentsByStatus;
}
