package com.barbershop.barber.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BarberRequest {

    @NotNull(message = "userId é obrigatório")
    private UUID userId;

    private String phone;

    private String specialties;

    private BigDecimal commissionRate;
}
