package com.otica_system.service.laboratory.impl;

import com.otica_system.domain.laboratory.Laboratory;
import com.otica_system.domain.laboratory.LaboratoryOrder;
import com.otica_system.domain.laboratory.LaboratoryOrderHistory;
import com.otica_system.domain.laboratory.LaboratoryOrderStatus;
import com.otica_system.domain.serviceorder.ServiceOrder;
import com.otica_system.dto.laboratory.CreateLaboratoryOrderDTO;
import com.otica_system.dto.laboratory.LaboratoryOrderDTO;
import com.otica_system.dto.laboratory.LaboratoryOrderHistoryDTO;
import com.otica_system.dto.laboratory.UpdateLaboratoryOrderStatusDTO;
import com.otica_system.exception.BusinessRuleException;
import com.otica_system.exception.ResourceNotFoundException;
import com.otica_system.repository.laboratory.LaboratoryOrderHistoryRepository;
import com.otica_system.repository.laboratory.LaboratoryOrderRepository;
import com.otica_system.repository.laboratory.LaboratoryRepository;
import com.otica_system.repository.serviceorder.ServiceOrderRepository;
import com.otica_system.service.laboratory.LaboratoryOrderService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@Transactional
public class LaboratoryOrderServiceImpl implements LaboratoryOrderService {

    private static final Set<LaboratoryOrderStatus> ACTIVE_STATUSES = Set.of(
            LaboratoryOrderStatus.PENDING_SEND,
            LaboratoryOrderStatus.SENT,
            LaboratoryOrderStatus.IN_PRODUCTION,
            LaboratoryOrderStatus.RECEIVED
    );

    private static final Map<LaboratoryOrderStatus, Set<LaboratoryOrderStatus>> ALLOWED_TRANSITIONS = transitions();

    private final LaboratoryOrderRepository orderRepository;
    private final LaboratoryOrderHistoryRepository historyRepository;
    private final LaboratoryRepository laboratoryRepository;
    private final ServiceOrderRepository serviceOrderRepository;

    public LaboratoryOrderServiceImpl(
            LaboratoryOrderRepository orderRepository,
            LaboratoryOrderHistoryRepository historyRepository,
            LaboratoryRepository laboratoryRepository,
            ServiceOrderRepository serviceOrderRepository
    ) {
        this.orderRepository = orderRepository;
        this.historyRepository = historyRepository;
        this.laboratoryRepository = laboratoryRepository;
        this.serviceOrderRepository = serviceOrderRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<LaboratoryOrderDTO> findAll() {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream().map(this::toDTO).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public LaboratoryOrderDTO findById(Long id) {
        return toDTO(findOrder(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<LaboratoryOrderHistoryDTO> findHistory(Long laboratoryOrderId) {
        findOrder(laboratoryOrderId);
        return historyRepository.findAllByLaboratoryOrder_IdOrderByCreatedAtAsc(laboratoryOrderId)
                .stream()
                .map(this::toHistoryDTO)
                .toList();
    }

    @Override
    public LaboratoryOrderDTO create(CreateLaboratoryOrderDTO dto) {
        ServiceOrder serviceOrder = serviceOrderRepository.findById(dto.serviceOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Ordem de serviço não encontrada com id: " + dto.serviceOrderId()));
        Laboratory laboratory = laboratoryRepository.findById(dto.laboratoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Laboratório não encontrado com id: " + dto.laboratoryId()));

        if (!laboratory.isActive()) {
            throw new BusinessRuleException("Não é possível criar pedidos para um laboratório inativo.");
        }
        if (orderRepository.existsByServiceOrder_IdAndLaboratory_IdAndStatusIn(
                serviceOrder.getId(), laboratory.getId(), ACTIVE_STATUSES)) {
            throw new BusinessRuleException("Já existe um pedido ativo para esta OS e este laboratório.");
        }

        LaboratoryOrder order = new LaboratoryOrder();
        order.setServiceOrder(serviceOrder);
        order.setLaboratory(laboratory);
        order.setNotes(dto.notes());
        LaboratoryOrder savedOrder = orderRepository.save(order);

        saveHistory(savedOrder, null, LaboratoryOrderStatus.PENDING_SEND, dto.notes());
        return toDTO(savedOrder);
    }

    @Override
    public LaboratoryOrderDTO updateStatus(Long id, UpdateLaboratoryOrderStatusDTO dto) {
        LaboratoryOrder order = findOrder(id);
        LaboratoryOrderStatus previousStatus = order.getStatus();
        LaboratoryOrderStatus newStatus = dto.status();

        validateTransition(previousStatus, newStatus);
        order.setStatus(newStatus);

        if (newStatus == LaboratoryOrderStatus.SENT) {
            order.setSentAt(LocalDateTime.now());
        } else if (newStatus == LaboratoryOrderStatus.RECEIVED) {
            order.setReceivedAt(LocalDateTime.now());
        }

        LaboratoryOrder savedOrder = orderRepository.save(order);
        saveHistory(savedOrder, previousStatus, newStatus, dto.notes());
        return toDTO(savedOrder);
    }

    private LaboratoryOrder findOrder(Long id) {
        return orderRepository.findDetailedById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido de laboratório não encontrado com id: " + id));
    }

    private void validateTransition(LaboratoryOrderStatus current, LaboratoryOrderStatus target) {
        if (current == null || target == null || current == target) {
            throw new BusinessRuleException("Transição de status inválida.");
        }
        if (target == LaboratoryOrderStatus.CANCELED && current != LaboratoryOrderStatus.COMPLETED
                && current != LaboratoryOrderStatus.CANCELED) {
            return;
        }
        if (!ALLOWED_TRANSITIONS.getOrDefault(current, Set.of()).contains(target)) {
            throw new BusinessRuleException("Não é permitido alterar o status de " + current + " para " + target + ".");
        }
    }

    private void saveHistory(
            LaboratoryOrder order,
            LaboratoryOrderStatus previousStatus,
            LaboratoryOrderStatus newStatus,
            String notes
    ) {
        LaboratoryOrderHistory history = new LaboratoryOrderHistory();
        history.setLaboratoryOrder(order);
        history.setPreviousStatus(previousStatus);
        history.setNewStatus(newStatus);
        history.setNotes(notes);
        historyRepository.save(history);
    }

    private LaboratoryOrderDTO toDTO(LaboratoryOrder order) {
        ServiceOrder serviceOrder = order.getServiceOrder();
        Laboratory laboratory = order.getLaboratory();
        return new LaboratoryOrderDTO(
                order.getId(),
                serviceOrder.getId(),
                serviceOrder.getStatus(),
                serviceOrder.getCustomerName(),
                serviceOrder.getCustomerPhone(),
                serviceOrder.getIssueDate(),
                serviceOrder.getDeliveryDate(),
                serviceOrder.getRightEyeSphere(),
                serviceOrder.getRightEyeCylinder(),
                serviceOrder.getRightEyeAxis(),
                serviceOrder.getLeftEyeSphere(),
                serviceOrder.getLeftEyeCylinder(),
                serviceOrder.getLeftEyeAxis(),
                serviceOrder.getAd(),
                serviceOrder.getDp(),
                serviceOrder.getDnp(),
                serviceOrder.getLensType(),
                laboratory.getId(),
                laboratory.getName(),
                laboratory.getWhatsapp(),
                order.getStatus(),
                order.getSentAt(),
                order.getReceivedAt(),
                order.getNotes(),
                order.getCreatedAt(),
                order.getUpdatedAt()
        );
    }

    private LaboratoryOrderHistoryDTO toHistoryDTO(LaboratoryOrderHistory history) {
        return new LaboratoryOrderHistoryDTO(
                history.getId(),
                history.getPreviousStatus(),
                history.getNewStatus(),
                history.getNotes(),
                history.getCreatedAt()
        );
    }

    private static Map<LaboratoryOrderStatus, Set<LaboratoryOrderStatus>> transitions() {
        Map<LaboratoryOrderStatus, Set<LaboratoryOrderStatus>> transitions = new EnumMap<>(LaboratoryOrderStatus.class);
        transitions.put(LaboratoryOrderStatus.PENDING_SEND, Set.of(LaboratoryOrderStatus.SENT));
        transitions.put(LaboratoryOrderStatus.SENT, Set.of(
                LaboratoryOrderStatus.IN_PRODUCTION,
                LaboratoryOrderStatus.RECEIVED
        ));
        transitions.put(LaboratoryOrderStatus.IN_PRODUCTION, Set.of(LaboratoryOrderStatus.RECEIVED));
        transitions.put(LaboratoryOrderStatus.RECEIVED, Set.of(LaboratoryOrderStatus.COMPLETED));
        return Map.copyOf(transitions);
    }
}
