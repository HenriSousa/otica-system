package com.otica_system.service.crm;

import com.otica_system.dto.crm.BirthdayCustomerDTO;

import java.util.List;

public interface BirthdayService {
    List<BirthdayCustomerDTO> findBirthdayCustomersThisMonth();
}
