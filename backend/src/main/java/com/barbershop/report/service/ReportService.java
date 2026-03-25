package com.barbershop.report.service;

import com.barbershop.barber.entity.Barber;
import com.barbershop.barber.repository.BarberRepository;
import com.barbershop.report.dto.DailyReportResponse;
import com.barbershop.report.dto.MonthlyReportResponse;
import com.barbershop.report.dto.WeeklyReportResponse;
import com.barbershop.scheduling.entity.Appointment.AppointmentStatus;
import com.barbershop.scheduling.repository.AppointmentRepository;
import com.barbershop.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.YearMonth;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class ReportService {

    private final AppointmentRepository appointmentRepository;
    private final BarberRepository barberRepository;

    @Transactional(readOnly = true)
    public DailyReportResponse getDailyReport(UUID barberId, LocalDate date) {
        Barber barber = findBarber(barberId);

        LocalDateTime start = date.atStartOfDay();
        LocalDateTime end = date.plusDays(1).atStartOfDay();

        Long totalAppointments = appointmentRepository.countByBarberAndPeriod(barberId, start, end);
        BigDecimal totalRevenue = appointmentRepository.sumRevenueByBarberAndPeriod(barberId, start, end);
        BigDecimal averageTicket = calculateAverageTicket(totalRevenue,
                appointmentRepository.countCompletedByBarberAndPeriod(barberId, start, end));
        Map<AppointmentStatus, Long> appointmentsByStatus = getStatusBreakdown(barberId, start, end);

        return DailyReportResponse.builder()
                .date(date)
                .barberId(barberId)
                .barberName(barber.getUser().getName())
                .totalAppointments(totalAppointments)
                .totalRevenue(totalRevenue)
                .averageTicket(averageTicket)
                .appointmentsByStatus(appointmentsByStatus)
                .build();
    }

    @Transactional(readOnly = true)
    public WeeklyReportResponse getWeeklyReport(UUID barberId, LocalDate startDate) {
        Barber barber = findBarber(barberId);

        LocalDate endDate = startDate.plusDays(6);
        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.plusDays(1).atStartOfDay();

        Long totalAppointments = appointmentRepository.countByBarberAndPeriod(barberId, start, end);
        BigDecimal totalRevenue = appointmentRepository.sumRevenueByBarberAndPeriod(barberId, start, end);
        BigDecimal averageTicket = calculateAverageTicket(totalRevenue,
                appointmentRepository.countCompletedByBarberAndPeriod(barberId, start, end));

        List<DailyReportResponse> dailyBreakdown = new ArrayList<>();
        for (int i = 0; i < 7; i++) {
            LocalDate day = startDate.plusDays(i);
            dailyBreakdown.add(getDailyReport(barberId, day));
        }

        return WeeklyReportResponse.builder()
                .startDate(startDate)
                .endDate(endDate)
                .barberId(barberId)
                .barberName(barber.getUser().getName())
                .totalAppointments(totalAppointments)
                .totalRevenue(totalRevenue)
                .averageTicket(averageTicket)
                .dailyBreakdown(dailyBreakdown)
                .build();
    }

    @Transactional(readOnly = true)
    public MonthlyReportResponse getMonthlyReport(UUID barberId, int year, int month) {
        Barber barber = findBarber(barberId);

        YearMonth yearMonth = YearMonth.of(year, month);
        LocalDate firstDay = yearMonth.atDay(1);
        LocalDate lastDay = yearMonth.atEndOfMonth();
        LocalDateTime start = firstDay.atStartOfDay();
        LocalDateTime end = lastDay.plusDays(1).atStartOfDay();

        Long totalAppointments = appointmentRepository.countByBarberAndPeriod(barberId, start, end);
        BigDecimal totalRevenue = appointmentRepository.sumRevenueByBarberAndPeriod(barberId, start, end);
        BigDecimal averageTicket = calculateAverageTicket(totalRevenue,
                appointmentRepository.countCompletedByBarberAndPeriod(barberId, start, end));

        // Generate weekly breakdown
        List<WeeklyReportResponse> weeklyBreakdown = new ArrayList<>();
        LocalDate weekStart = firstDay;
        while (!weekStart.isAfter(lastDay)) {
            LocalDate weekEnd = weekStart.plusDays(6);
            if (weekEnd.isAfter(lastDay)) {
                weekEnd = lastDay;
            }
            weeklyBreakdown.add(buildWeekReport(barberId, barber, weekStart, weekEnd));
            weekStart = weekEnd.plusDays(1);
        }

        return MonthlyReportResponse.builder()
                .month(month)
                .year(year)
                .barberId(barberId)
                .barberName(barber.getUser().getName())
                .totalAppointments(totalAppointments)
                .totalRevenue(totalRevenue)
                .averageTicket(averageTicket)
                .weeklyBreakdown(weeklyBreakdown)
                .build();
    }

    @Transactional(readOnly = true)
    public List<DailyReportResponse> getAllBarbersReport(LocalDate date) {
        List<Barber> barbers = barberRepository.findByActiveTrue();
        List<DailyReportResponse> reports = new ArrayList<>();
        for (Barber barber : barbers) {
            reports.add(getDailyReport(barber.getId(), date));
        }
        return reports;
    }

    // --- Private helpers ---

    private Barber findBarber(UUID barberId) {
        return barberRepository.findById(barberId)
                .orElseThrow(() -> new ResourceNotFoundException("Barbeiro", barberId));
    }

    private Map<AppointmentStatus, Long> getStatusBreakdown(UUID barberId, LocalDateTime start, LocalDateTime end) {
        List<Object[]> results = appointmentRepository.countByBarberAndPeriodGroupByStatus(barberId, start, end);
        Map<AppointmentStatus, Long> map = new EnumMap<>(AppointmentStatus.class);
        for (Object[] row : results) {
            AppointmentStatus status = (AppointmentStatus) row[0];
            Long count = (Long) row[1];
            map.put(status, count);
        }
        return map;
    }

    private BigDecimal calculateAverageTicket(BigDecimal totalRevenue, Long completedCount) {
        if (completedCount == null || completedCount == 0) {
            return BigDecimal.ZERO;
        }
        return totalRevenue.divide(BigDecimal.valueOf(completedCount), 2, RoundingMode.HALF_UP);
    }

    private WeeklyReportResponse buildWeekReport(UUID barberId, Barber barber, LocalDate weekStart, LocalDate weekEnd) {
        LocalDateTime start = weekStart.atStartOfDay();
        LocalDateTime end = weekEnd.plusDays(1).atStartOfDay();

        Long totalAppointments = appointmentRepository.countByBarberAndPeriod(barberId, start, end);
        BigDecimal totalRevenue = appointmentRepository.sumRevenueByBarberAndPeriod(barberId, start, end);
        BigDecimal averageTicket = calculateAverageTicket(totalRevenue,
                appointmentRepository.countCompletedByBarberAndPeriod(barberId, start, end));

        long days = weekEnd.toEpochDay() - weekStart.toEpochDay() + 1;
        List<DailyReportResponse> dailyBreakdown = new ArrayList<>();
        for (int i = 0; i < days; i++) {
            dailyBreakdown.add(getDailyReport(barberId, weekStart.plusDays(i)));
        }

        return WeeklyReportResponse.builder()
                .startDate(weekStart)
                .endDate(weekEnd)
                .barberId(barberId)
                .barberName(barber.getUser().getName())
                .totalAppointments(totalAppointments)
                .totalRevenue(totalRevenue)
                .averageTicket(averageTicket)
                .dailyBreakdown(dailyBreakdown)
                .build();
    }
}
