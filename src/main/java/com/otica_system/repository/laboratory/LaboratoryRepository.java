package com.otica_system.repository.laboratory;

import com.otica_system.domain.laboratory.Laboratory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LaboratoryRepository extends JpaRepository<Laboratory, Long> {

    List<Laboratory> findAllByOrderByNameAsc();

    List<Laboratory> findAllByActiveTrueOrderByNameAsc();
}
