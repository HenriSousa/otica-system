package com.otica_system.repository.laboratory;

import com.otica_system.domain.laboratory.LaboratoryOrderHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LaboratoryOrderHistoryRepository extends JpaRepository<LaboratoryOrderHistory, Long> {

    List<LaboratoryOrderHistory> findAllByLaboratoryOrder_IdOrderByCreatedAtAsc(Long laboratoryOrderId);
}
