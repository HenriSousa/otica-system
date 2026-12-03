package com.otica_system.service.laboratory.impl;

import com.otica_system.domain.laboratory.Laboratory;
import com.otica_system.dto.laboratory.LaboratoryDTO;
import com.otica_system.dto.laboratory.SaveLaboratoryDTO;
import com.otica_system.exception.ResourceNotFoundException;
import com.otica_system.repository.laboratory.LaboratoryRepository;
import com.otica_system.service.laboratory.LaboratoryService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class LaboratoryServiceImpl implements LaboratoryService {

    private final LaboratoryRepository repository;

    public LaboratoryServiceImpl(LaboratoryRepository repository) {
        this.repository = repository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<LaboratoryDTO> findAll() {
        return repository.findAllByOrderByNameAsc().stream().map(this::toDTO).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<LaboratoryDTO> findActive() {
        return repository.findAllByActiveTrueOrderByNameAsc().stream().map(this::toDTO).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public LaboratoryDTO findById(Long id) {
        return repository.findById(id)
                .map(this::toDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Laboratório não encontrado com id: " + id));
    }

    @Override
    public LaboratoryDTO create(SaveLaboratoryDTO dto) {
        Laboratory laboratory = new Laboratory();
        apply(dto, laboratory);
        return toDTO(repository.save(laboratory));
    }

    @Override
    public LaboratoryDTO update(Long id, SaveLaboratoryDTO dto) {
        Laboratory laboratory = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Laboratório não encontrado com id: " + id));
        apply(dto, laboratory);
        return toDTO(repository.save(laboratory));
    }

    @Override
    public LaboratoryDTO setActive(Long id, boolean active) {
        Laboratory laboratory = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Laboratório não encontrado com id: " + id));
        laboratory.setActive(active);
        return toDTO(repository.save(laboratory));
    }

    private void apply(SaveLaboratoryDTO dto, Laboratory laboratory) {
        laboratory.setName(dto.name().trim());
        laboratory.setContactName(dto.contactName());
        laboratory.setPhone(dto.phone());
        laboratory.setWhatsapp(dto.whatsapp());
        laboratory.setEmail(dto.email());
        laboratory.setAddress(dto.address());
    }

    private LaboratoryDTO toDTO(Laboratory laboratory) {
        return new LaboratoryDTO(
                laboratory.getId(),
                laboratory.getName(),
                laboratory.getContactName(),
                laboratory.getPhone(),
                laboratory.getWhatsapp(),
                laboratory.getEmail(),
                laboratory.getAddress(),
                laboratory.isActive(),
                laboratory.getCreatedAt(),
                laboratory.getUpdatedAt()
        );
    }
}
