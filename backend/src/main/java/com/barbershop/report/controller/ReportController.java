package com.barbershop.report.controller;

import com.barbershop.report.dto.DailyReportResponse;
import com.barbershop.report.dto.MonthlyReportResponse;
import com.barbershop.report.dto.WeeklyReportResponse;
import com.barbershop.report.service.ReportService;
import com.barbershop.shared.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'BARBER')")
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/daily")
    public ResponseEntity<ApiResponse<DailyReportResponse>> getDailyReport(
            @RequestParam UUID barberId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        DailyReportResponse report = reportService.getDailyReport(barberId, date);
        return ResponseEntity.ok(ApiResponse.ok(report));
    }

    @GetMapping("/weekly")
    public ResponseEntity<ApiResponse<WeeklyReportResponse>> getWeeklyReport(
            @RequestParam UUID barberId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate) {
        WeeklyReportResponse report = reportService.getWeeklyReport(barberId, startDate);
        return ResponseEntity.ok(ApiResponse.ok(report));
    }

    @GetMapping("/monthly")
    public ResponseEntity<ApiResponse<MonthlyReportResponse>> getMonthlyReport(
            @RequestParam UUID barberId,
            @RequestParam int year,
            @RequestParam int month) {
        MonthlyReportResponse report = reportService.getMonthlyReport(barberId, year, month);
        return ResponseEntity.ok(ApiResponse.ok(report));
    }

    @GetMapping("/all-barbers")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<DailyReportResponse>>> getAllBarbersReport(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        List<DailyReportResponse> reports = reportService.getAllBarbersReport(date);
        return ResponseEntity.ok(ApiResponse.ok(reports));
    }
}
