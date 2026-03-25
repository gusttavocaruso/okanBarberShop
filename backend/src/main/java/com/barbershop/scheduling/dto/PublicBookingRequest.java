package com.barbershop.scheduling.dto;

import jakarta.validation.constraints.NotBlank;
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
public class PublicBookingRequest {

    @NotNull(message = "barberId é obrigatório")
    private UUID barberId;

    @NotNull(message = "serviceId é obrigatório")
    private UUID serviceId;

    @NotBlank(message = "clientName é obrigatório")
    private String clientName;

    @NotBlank(message = "clientPhone é obrigatório")
    private String clientPhone;

    private String clientEmail;

    @NotNull(message = "scheduledAt é obrigatório")
    private LocalDateTime scheduledAt;

    private String notes;
}
