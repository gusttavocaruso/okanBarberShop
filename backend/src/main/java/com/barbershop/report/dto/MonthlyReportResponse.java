package com.barbershop.report.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MonthlyReportResponse {

    private Integer month;
    private Integer year;
    private UUID barberId;
    private String barberName;
    private Long totalAppointments;
    private BigDecimal totalRevenue;
    private BigDecimal averageTicket;
    private List<WeeklyReportResponse> weeklyBreakdown;
}
