package com.barbershop.scheduling.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AppointmentRequest {

    @NotNull(message = "barberId é obrigatório")
    private UUID barberId;

    @NotNull(message = "clientId é obrigatório")
    private UUID clientId;

    @NotNull(message = "serviceId é obrigatório")
    private UUID serviceId;

    @NotNull(message = "scheduledAt é obrigatório")
    private LocalDateTime scheduledAt;

    private String notes;
}
