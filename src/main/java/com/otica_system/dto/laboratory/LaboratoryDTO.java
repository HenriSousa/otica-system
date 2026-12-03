package com.otica_system.dto.laboratory;

import java.time.LocalDateTime;

public record LaboratoryDTO(
        Long id,
        String name,
        String contactName,
        String phone,
        String whatsapp,
        String email,
        String address,
        boolean active,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
