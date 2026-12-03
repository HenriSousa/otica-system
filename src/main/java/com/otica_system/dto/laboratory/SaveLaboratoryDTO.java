package com.otica_system.dto.laboratory;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record SaveLaboratoryDTO(
        @NotBlank(message = "Nome do laboratório é obrigatório") String name,
        String contactName,
        String phone,
        String whatsapp,
        @Email(message = "E-mail inválido") String email,
        String address
) {
}
