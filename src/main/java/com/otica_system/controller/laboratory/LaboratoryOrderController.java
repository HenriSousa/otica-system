package com.otica_system.controller.laboratory;

import com.otica_system.dto.laboratory.CreateLaboratoryOrderDTO;
import com.otica_system.dto.laboratory.LaboratoryOrderDTO;
import com.otica_system.dto.laboratory.LaboratoryOrderHistoryDTO;
import com.otica_system.dto.laboratory.UpdateLaboratoryOrderStatusDTO;
import com.otica_system.service.laboratory.LaboratoryOrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/laboratory-orders")
public class LaboratoryOrderController {

    private final LaboratoryOrderService service;

    public LaboratoryOrderController(LaboratoryOrderService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<LaboratoryOrderDTO> create(@Valid @RequestBody CreateLaboratoryOrderDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(dto));
    }

    @GetMapping
    public ResponseEntity<List<LaboratoryOrderDTO>> findAll() {
        return ResponseEntity.ok(service.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<LaboratoryOrderDTO> findById(@PathVariable Long id) {
        return ResponseEntity.ok(service.findById(id));
    }

    @GetMapping("/{id}/history")
    public ResponseEntity<List<LaboratoryOrderHistoryDTO>> findHistory(@PathVariable Long id) {
        return ResponseEntity.ok(service.findHistory(id));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<LaboratoryOrderDTO> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateLaboratoryOrderStatusDTO dto
    ) {
        return ResponseEntity.ok(service.updateStatus(id, dto));
    }
}
