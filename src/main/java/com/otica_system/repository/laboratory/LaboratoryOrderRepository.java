package com.otica_system.repository.laboratory;

import com.otica_system.domain.laboratory.LaboratoryOrder;
import com.otica_system.domain.laboratory.LaboratoryOrderStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface LaboratoryOrderRepository extends JpaRepository<LaboratoryOrder, Long> {

    @EntityGraph(attributePaths = {"serviceOrder", "laboratory"})
    List<LaboratoryOrder> findAllByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = {"serviceOrder", "laboratory"})
    Optional<LaboratoryOrder> findDetailedById(Long id);

    boolean existsByServiceOrder_IdAndLaboratory_IdAndStatusIn(
            Long serviceOrderId,
            Long laboratoryId,
            Collection<LaboratoryOrderStatus> statuses
    );
}
