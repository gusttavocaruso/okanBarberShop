package com.barbershop.service.controller;

import com.barbershop.service.dto.ServiceRequest;
import com.barbershop.service.dto.ServiceResponse;
import com.barbershop.service.dto.ServiceSummary;
import com.barbershop.service.service.ServiceService;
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
@RequestMapping("/api/services")
@RequiredArgsConstructor
public class ServiceController {

    private final ServiceService serviceService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<ServiceResponse>>> getAllServices(Pageable pageable) {
        Page<ServiceResponse> services = serviceService.getAllServices(pageable);
        return ResponseEntity.ok(ApiResponse.ok(services));
    }

    @GetMapping("/active")
    public ResponseEntity<ApiResponse<List<ServiceSummary>>> getActiveServices() {
        List<ServiceSummary> services = serviceService.getActiveServices();
        return ResponseEntity.ok(ApiResponse.ok(services));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ServiceResponse>> getServiceById(@PathVariable UUID id) {
        ServiceResponse service = serviceService.getServiceById(id);
        return ResponseEntity.ok(ApiResponse.ok(service));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ServiceResponse>> createService(@Valid @RequestBody ServiceRequest request) {
        ServiceResponse service = serviceService.createService(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Serviço criado com sucesso", service));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ServiceResponse>> updateService(
            @PathVariable UUID id,
            @Valid @RequestBody ServiceRequest request) {
        ServiceResponse service = serviceService.updateService(id, request);
        return ResponseEntity.ok(ApiResponse.ok("Serviço atualizado com sucesso", service));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deactivateService(@PathVariable UUID id) {
        serviceService.deactivateService(id);
        return ResponseEntity.ok(ApiResponse.ok("Serviço desativado com sucesso", null));
    }

    @PutMapping("/{id}/activate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> activateService(@PathVariable UUID id) {
        serviceService.activateService(id);
        return ResponseEntity.ok(ApiResponse.ok("Serviço reativado com sucesso", null));
    }
}
