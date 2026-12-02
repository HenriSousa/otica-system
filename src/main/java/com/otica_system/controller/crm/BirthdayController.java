package com.otica_system.controller.crm;

import com.otica_system.dto.crm.BirthdayCustomerDTO;
import com.otica_system.service.crm.BirthdayService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/crm/birthdays")
public class BirthdayController {

    private final BirthdayService service;

    public BirthdayController(BirthdayService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<BirthdayCustomerDTO>> getBirthdayCustomers() {
        List<BirthdayCustomerDTO> customers = service.findBirthdayCustomersThisMonth();
        return ResponseEntity.ok(customers);
    }
}
