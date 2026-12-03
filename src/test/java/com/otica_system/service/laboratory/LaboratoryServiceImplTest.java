package com.otica_system.service.laboratory;

import com.otica_system.domain.laboratory.Laboratory;
import com.otica_system.dto.laboratory.SaveLaboratoryDTO;
import com.otica_system.repository.laboratory.LaboratoryRepository;
import com.otica_system.service.laboratory.impl.LaboratoryServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class LaboratoryServiceImplTest {

    @Mock
    private LaboratoryRepository repository;

    @InjectMocks
    private LaboratoryServiceImpl service;

    @Test
    void createTrimsNameAndStartsLaboratoryActive() {
        when(repository.save(any(Laboratory.class))).thenAnswer(invocation -> {
            Laboratory saved = invocation.getArgument(0);
            saved.setId(5L);
            return saved;
        });

        var result = service.create(new SaveLaboratoryDTO("  Lab Central  ", "Contato", "81999990000", null, null, null));

        assertEquals("Lab Central", result.name());
        assertTrue(result.active());
        verify(repository).save(any(Laboratory.class));
    }

    @Test
    void updateChangesLaboratoryDetailsWithoutChangingActiveFlag() {
        Laboratory laboratory = new Laboratory();
        laboratory.setId(5L);
        laboratory.setName("Nome antigo");
        laboratory.setActive(false);
        when(repository.findById(5L)).thenReturn(Optional.of(laboratory));
        when(repository.save(any(Laboratory.class))).thenAnswer(invocation -> invocation.getArgument(0));

        var result = service.update(5L,
                new SaveLaboratoryDTO("Nome atualizado", null, null, "81999990000", null, null));

        assertEquals("Nome atualizado", result.name());
        assertFalse(result.active());
    }

    @Test
    void setActiveUpdatesTheExistingLaboratoryInsteadOfDeletingIt() {
        Laboratory laboratory = new Laboratory();
        laboratory.setId(5L);
        laboratory.setName("Lab Vinculado");
        laboratory.setActive(true);
        when(repository.findById(5L)).thenReturn(Optional.of(laboratory));
        when(repository.save(any(Laboratory.class))).thenAnswer(invocation -> invocation.getArgument(0));

        var result = service.setActive(5L, false);

        assertFalse(result.active());
        ArgumentCaptor<Laboratory> captor = ArgumentCaptor.forClass(Laboratory.class);
        verify(repository).save(captor.capture());
        assertEquals(5L, captor.getValue().getId());
    }
}
