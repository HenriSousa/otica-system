package com.otica_system.service.laboratory;

import com.otica_system.dto.laboratory.CreateLaboratoryOrderDTO;
import com.otica_system.dto.laboratory.LaboratoryOrderDTO;
import com.otica_system.dto.laboratory.LaboratoryOrderHistoryDTO;
import com.otica_system.dto.laboratory.UpdateLaboratoryOrderStatusDTO;

import java.util.List;

public interface LaboratoryOrderService {

    List<LaboratoryOrderDTO> findAll();

    LaboratoryOrderDTO findById(Long id);

    List<LaboratoryOrderHistoryDTO> findHistory(Long laboratoryOrderId);

    LaboratoryOrderDTO create(CreateLaboratoryOrderDTO dto);

    LaboratoryOrderDTO updateStatus(Long id, UpdateLaboratoryOrderStatusDTO dto);
}
