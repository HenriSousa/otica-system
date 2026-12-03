package com.otica_system.dto.laboratory;

import com.otica_system.domain.laboratory.LaboratoryOrderStatus;

import java.time.LocalDateTime;

public record LaboratoryOrderHistoryDTO(
        Long id,
        LaboratoryOrderStatus previousStatus,
        LaboratoryOrderStatus newStatus,
        String notes,
        LocalDateTime createdAt
) {
}
