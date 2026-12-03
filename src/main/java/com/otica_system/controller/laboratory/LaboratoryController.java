package com.otica_system.controller.laboratory;

import com.otica_system.dto.laboratory.LaboratoryDTO;
import com.otica_system.dto.laboratory.SaveLaboratoryDTO;
import com.otica_system.dto.laboratory.SetLaboratoryActiveDTO;
import com.otica_system.service.laboratory.LaboratoryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/laboratories")
public class LaboratoryController {

    private final LaboratoryService service;

    public LaboratoryController(LaboratoryService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<LaboratoryDTO> create(@Valid @RequestBody SaveLaboratoryDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(dto));
    }

    @GetMapping
    public ResponseEntity<List<LaboratoryDTO>> findAll() {
        return ResponseEntity.ok(service.findAll());
    }

    @GetMapping("/active")
    public ResponseEntity<List<LaboratoryDTO>> findActive() {
        return ResponseEntity.ok(service.findActive());
    }

    @GetMapping("/{id}")
    public ResponseEntity<LaboratoryDTO> findById(@PathVariable Long id) {
        return ResponseEntity.ok(service.findById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<LaboratoryDTO> update(@PathVariable Long id, @Valid @RequestBody SaveLaboratoryDTO dto) {
        return ResponseEntity.ok(service.update(id, dto));
    }

    @PatchMapping("/{id}/active")
    public ResponseEntity<LaboratoryDTO> setActive(
            @PathVariable Long id,
            @RequestBody SetLaboratoryActiveDTO dto
    ) {
        return ResponseEntity.ok(service.setActive(id, dto.active()));
    }
}
