package com.barbershop.barber.controller;

import com.barbershop.barber.dto.BarberRequest;
import com.barbershop.barber.dto.BarberResponse;
import com.barbershop.barber.dto.BarberSummary;
import com.barbershop.barber.service.BarberService;
import com.barbershop.shared.dto.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/barbers")
@RequiredArgsConstructor
public class BarberController {

    private final BarberService barberService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<BarberResponse>>> getAllBarbers(Pageable pageable) {
        Page<BarberResponse> barbers = barberService.getAllBarbers(pageable);
        return ResponseEntity.ok(ApiResponse.ok(barbers));
    }

    @GetMapping("/active")
    public ResponseEntity<ApiResponse<List<BarberSummary>>> getActiveBarbers() {
        List<BarberSummary> barbers = barberService.getActiveBarbers();
        return ResponseEntity.ok(ApiResponse.ok(barbers));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<BarberResponse>> getBarberById(@PathVariable UUID id) {
        BarberResponse barber = barberService.getBarberById(id);
        return ResponseEntity.ok(ApiResponse.ok(barber));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<BarberResponse>> createBarber(@Valid @RequestBody BarberRequest request) {
        BarberResponse barber = barberService.createBarber(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Barbeiro criado com sucesso", barber));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<BarberResponse>> updateBarber(
            @PathVariable UUID id,
            @Valid @RequestBody BarberRequest request) {
        BarberResponse barber = barberService.updateBarber(id, request);
        return ResponseEntity.ok(ApiResponse.ok("Barbeiro atualizado com sucesso", barber));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deactivateBarber(@PathVariable UUID id) {
        barberService.deactivateBarber(id);
        return ResponseEntity.ok(ApiResponse.ok("Barbeiro desativado com sucesso", null));
    }

    @PutMapping("/{id}/activate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> activateBarber(@PathVariable UUID id) {
        barberService.activateBarber(id);
        return ResponseEntity.ok(ApiResponse.ok("Barbeiro reativado com sucesso", null));
    }
}
