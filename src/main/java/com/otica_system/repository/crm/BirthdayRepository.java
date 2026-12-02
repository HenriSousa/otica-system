package com.otica_system.repository.crm;

import com.otica_system.domain.customer.Customer;
import com.otica_system.dto.crm.BirthdayCustomerDTO;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BirthdayRepository extends JpaRepository<Customer, Long> {

    @Query(value = "SELECT new com.otica_system.dto.crm.BirthdayCustomerDTO(" +
            "c.id, c.name, c.phone, c.cpf, c.birthDate, " +
            "COUNT(s.id), COALESCE(SUM(s.totalValue), 0), MAX(s.issueDate)) " +
            "FROM Customer c " +
            "LEFT JOIN ServiceOrder s ON s.customer = c " +
            "WHERE c.birthDate IS NOT NULL AND MONTH(c.birthDate) = MONTH(CURRENT_DATE()) " +
            "GROUP BY c.id, c.name, c.phone, c.cpf, c.birthDate " +
            "ORDER BY DAY(c.birthDate)")
    List<BirthdayCustomerDTO> findBirthdayCustomersThisMonth();
}
