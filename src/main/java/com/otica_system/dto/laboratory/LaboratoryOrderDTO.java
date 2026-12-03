package com.otica_system.dto.laboratory;

import com.otica_system.domain.laboratory.LaboratoryOrderStatus;
import com.otica_system.domain.serviceorder.ServiceOrderStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record LaboratoryOrderDTO(
        Long id,
        Long serviceOrderId,
        ServiceOrderStatus serviceOrderStatus,
        String customerName,
        String customerPhone,
        LocalDate issueDate,
        LocalDate deliveryDate,
        String rightEyeSphere,
        String rightEyeCylinder,
        String rightEyeAxis,
        String leftEyeSphere,
        String leftEyeCylinder,
        String leftEyeAxis,
        String ad,
        String dp,
        String dnp,
        String lensType,
        Long laboratoryId,
        String laboratoryName,
        String laboratoryWhatsapp,
        LaboratoryOrderStatus status,
        LocalDateTime sentAt,
        LocalDateTime receivedAt,
        String notes,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
