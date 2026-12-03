package com.otica_system.dto.laboratory;

import com.otica_system.domain.laboratory.LaboratoryOrderStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateLaboratoryOrderStatusDTO(
        @NotNull(message = "Status é obrigatório") LaboratoryOrderStatus status,
        String notes
) {
}
