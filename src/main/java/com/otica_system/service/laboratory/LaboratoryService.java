package com.otica_system.service.laboratory;

import com.otica_system.dto.laboratory.LaboratoryDTO;
import com.otica_system.dto.laboratory.SaveLaboratoryDTO;

import java.util.List;

public interface LaboratoryService {

    List<LaboratoryDTO> findAll();

    List<LaboratoryDTO> findActive();

    LaboratoryDTO findById(Long id);

    LaboratoryDTO create(SaveLaboratoryDTO dto);

    LaboratoryDTO update(Long id, SaveLaboratoryDTO dto);

    LaboratoryDTO setActive(Long id, boolean active);
}
