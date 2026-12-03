package com.otica_system.dto.laboratory;

import jakarta.validation.constraints.NotNull;

public record CreateLaboratoryOrderDTO(
        @NotNull(message = "Ordem de serviço é obrigatória") Long serviceOrderId,
        @NotNull(message = "Laboratório é obrigatório") Long laboratoryId,
        String notes
) {
}
