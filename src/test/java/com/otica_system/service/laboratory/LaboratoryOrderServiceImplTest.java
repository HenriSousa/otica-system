package com.otica_system.service.laboratory;

import com.otica_system.domain.laboratory.Laboratory;
import com.otica_system.domain.laboratory.LaboratoryOrder;
import com.otica_system.domain.laboratory.LaboratoryOrderHistory;
import com.otica_system.domain.laboratory.LaboratoryOrderStatus;
import com.otica_system.domain.serviceorder.ServiceOrder;
import com.otica_system.domain.serviceorder.ServiceOrderStatus;
import com.otica_system.dto.laboratory.CreateLaboratoryOrderDTO;
import com.otica_system.dto.laboratory.UpdateLaboratoryOrderStatusDTO;
import com.otica_system.exception.BusinessRuleException;
import com.otica_system.repository.laboratory.LaboratoryOrderHistoryRepository;
import com.otica_system.repository.laboratory.LaboratoryOrderRepository;
import com.otica_system.repository.laboratory.LaboratoryRepository;
import com.otica_system.repository.serviceorder.ServiceOrderRepository;
import com.otica_system.service.laboratory.impl.LaboratoryOrderServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class LaboratoryOrderServiceImplTest {

    @Mock
    private LaboratoryOrderRepository orderRepository;

    @Mock
    private LaboratoryOrderHistoryRepository historyRepository;

    @Mock
    private LaboratoryRepository laboratoryRepository;

    @Mock
    private ServiceOrderRepository serviceOrderRepository;

    @InjectMocks
    private LaboratoryOrderServiceImpl service;

    private ServiceOrder serviceOrder;
    private Laboratory laboratory;

    @BeforeEach
    void setUp() {
        serviceOrder = new ServiceOrder();
        serviceOrder.setId(21L);
        serviceOrder.setStatus(ServiceOrderStatus.WAITING_LABORATORY);
        serviceOrder.setCustomerName("Cliente Teste");

        laboratory = new Laboratory();
        laboratory.setId(8L);
        laboratory.setName("Laboratório Central");
        laboratory.setWhatsapp("81999998888");
        laboratory.setActive(true);
    }

    @Test
    void createStartsPendingAndRecordsInitialHistoryWithoutChangingServiceOrder() {
        when(serviceOrderRepository.findById(21L)).thenReturn(Optional.of(serviceOrder));
        when(laboratoryRepository.findById(8L)).thenReturn(Optional.of(laboratory));
        when(orderRepository.existsByServiceOrder_IdAndLaboratory_IdAndStatusIn(
                org.mockito.ArgumentMatchers.eq(21L),
                org.mockito.ArgumentMatchers.eq(8L),
                anyCollection()
        )).thenReturn(false);
        when(orderRepository.save(any(LaboratoryOrder.class))).thenAnswer(invocation -> {
            LaboratoryOrder saved = invocation.getArgument(0);
            saved.setId(33L);
            return saved;
        });
        when(historyRepository.save(any(LaboratoryOrderHistory.class))).thenAnswer(invocation -> invocation.getArgument(0));

        var result = service.create(new CreateLaboratoryOrderDTO(21L, 8L, "Conferir montagem"));

        assertEquals(LaboratoryOrderStatus.PENDING_SEND, result.status());
        assertEquals(ServiceOrderStatus.WAITING_LABORATORY, serviceOrder.getStatus());
        ArgumentCaptor<LaboratoryOrderHistory> historyCaptor = ArgumentCaptor.forClass(LaboratoryOrderHistory.class);
        verify(historyRepository).save(historyCaptor.capture());
        assertEquals(null, historyCaptor.getValue().getPreviousStatus());
        assertEquals(LaboratoryOrderStatus.PENDING_SEND, historyCaptor.getValue().getNewStatus());
        assertEquals("Conferir montagem", historyCaptor.getValue().getNotes());
    }

    @Test
    void createRejectsDuplicateActiveOrderForSameServiceOrderAndLaboratory() {
        when(serviceOrderRepository.findById(21L)).thenReturn(Optional.of(serviceOrder));
        when(laboratoryRepository.findById(8L)).thenReturn(Optional.of(laboratory));
        when(orderRepository.existsByServiceOrder_IdAndLaboratory_IdAndStatusIn(
                org.mockito.ArgumentMatchers.eq(21L),
                org.mockito.ArgumentMatchers.eq(8L),
                anyCollection()
        )).thenReturn(true);

        assertThrows(BusinessRuleException.class,
                () -> service.create(new CreateLaboratoryOrderDTO(21L, 8L, null)));
        verify(orderRepository, never()).save(any(LaboratoryOrder.class));
        verify(historyRepository, never()).save(any(LaboratoryOrderHistory.class));
    }

    @Test
    void createRejectsInactiveLaboratory() {
        laboratory.setActive(false);
        when(serviceOrderRepository.findById(21L)).thenReturn(Optional.of(serviceOrder));
        when(laboratoryRepository.findById(8L)).thenReturn(Optional.of(laboratory));

        assertThrows(BusinessRuleException.class,
                () -> service.create(new CreateLaboratoryOrderDTO(21L, 8L, null)));
        verify(orderRepository, never()).save(any(LaboratoryOrder.class));
    }

    @Test
    void updateStatusRecordsSentTimestampAndHistoryAtomically() {
        LaboratoryOrder order = order(LaboratoryOrderStatus.PENDING_SEND);
        when(orderRepository.findDetailedById(33L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(LaboratoryOrder.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(historyRepository.save(any(LaboratoryOrderHistory.class))).thenAnswer(invocation -> invocation.getArgument(0));

        var result = service.updateStatus(33L,
                new UpdateLaboratoryOrderStatusDTO(LaboratoryOrderStatus.SENT, "Enviado manualmente"));

        assertEquals(LaboratoryOrderStatus.SENT, result.status());
        assertNotNull(order.getSentAt());
        assertEquals(ServiceOrderStatus.WAITING_LABORATORY, serviceOrder.getStatus());
        ArgumentCaptor<LaboratoryOrderHistory> historyCaptor = ArgumentCaptor.forClass(LaboratoryOrderHistory.class);
        verify(historyRepository).save(historyCaptor.capture());
        assertEquals(LaboratoryOrderStatus.PENDING_SEND, historyCaptor.getValue().getPreviousStatus());
        assertEquals(LaboratoryOrderStatus.SENT, historyCaptor.getValue().getNewStatus());
        assertEquals("Enviado manualmente", historyCaptor.getValue().getNotes());
    }

    @Test
    void updateStatusRejectsInvalidTransitionWithoutSaving() {
        LaboratoryOrder order = order(LaboratoryOrderStatus.PENDING_SEND);
        when(orderRepository.findDetailedById(33L)).thenReturn(Optional.of(order));

        assertThrows(BusinessRuleException.class,
                () -> service.updateStatus(33L,
                        new UpdateLaboratoryOrderStatusDTO(LaboratoryOrderStatus.RECEIVED, null)));
        verify(orderRepository, never()).save(any(LaboratoryOrder.class));
        verify(historyRepository, never()).save(any(LaboratoryOrderHistory.class));
    }

    private LaboratoryOrder order(LaboratoryOrderStatus status) {
        LaboratoryOrder order = new LaboratoryOrder();
        order.setId(33L);
        order.setServiceOrder(serviceOrder);
        order.setLaboratory(laboratory);
        order.setStatus(status);
        order.setNotes("Observação original");
        return order;
    }
}
