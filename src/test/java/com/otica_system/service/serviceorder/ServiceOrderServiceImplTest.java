package com.otica_system.service.serviceorder;

import com.otica_system.domain.serviceorder.ServiceOrder;
import com.otica_system.domain.serviceorder.ServiceOrderStatus;
import com.otica_system.repository.customer.CustomerRepository;
import com.otica_system.repository.serviceorder.ServiceOrderRepository;
import com.otica_system.service.crm.CustomerClassificationService;
import com.otica_system.service.serviceorder.impl.ServiceOrderServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ServiceOrderServiceImplTest {

    @Mock
    private ServiceOrderRepository repository;

    @Mock
    private CustomerRepository customerRepository;

    @Mock
    private CustomerClassificationService classificationService;

    @InjectMocks
    private ServiceOrderServiceImpl service;

    @Test
    void findAwaitingPickupQueriesOnlyAwaitingPickupStatus() {
        List<ServiceOrder> expected = List.of(new ServiceOrder());
        when(repository.findByStatusOrderByIssueDateAsc(ServiceOrderStatus.AWAITING_PICKUP))
                .thenReturn(expected);

        List<ServiceOrder> result = service.findAwaitingPickup();

        assertSame(expected, result);
        verify(repository).findByStatusOrderByIssueDateAsc(ServiceOrderStatus.AWAITING_PICKUP);
    }
}
