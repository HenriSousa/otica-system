package com.otica_system.service.crm.impl;

import com.otica_system.dto.crm.BirthdayCustomerDTO;
import com.otica_system.repository.crm.BirthdayRepository;
import com.otica_system.service.crm.BirthdayService;
import com.otica_system.service.crm.CustomerClassificationService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class BirthdayServiceImpl implements BirthdayService {

    private final BirthdayRepository repository;
    private final CustomerClassificationService classificationService;

    public BirthdayServiceImpl(BirthdayRepository repository, CustomerClassificationService classificationService) {
        this.repository = repository;
        this.classificationService = classificationService;
    }

    @Override
    public List<BirthdayCustomerDTO> findBirthdayCustomersThisMonth() {
        return repository.findBirthdayCustomersThisMonth();
    }
}
