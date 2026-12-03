package com.otica_system.domain.laboratory;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "laboratory_order_history")
public class LaboratoryOrderHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "laboratory_order_id", nullable = false)
    private LaboratoryOrder laboratoryOrder;

    @Enumerated(EnumType.STRING)
    @Column(length = 30)
    private LaboratoryOrderStatus previousStatus;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private LaboratoryOrderStatus newStatus;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }

    public Long getId() {
        return id;
    }

    public LaboratoryOrder getLaboratoryOrder() {
        return laboratoryOrder;
    }

    public void setLaboratoryOrder(LaboratoryOrder laboratoryOrder) {
        this.laboratoryOrder = laboratoryOrder;
    }

    public LaboratoryOrderStatus getPreviousStatus() {
        return previousStatus;
    }

    public void setPreviousStatus(LaboratoryOrderStatus previousStatus) {
        this.previousStatus = previousStatus;
    }

    public LaboratoryOrderStatus getNewStatus() {
        return newStatus;
    }

    public void setNewStatus(LaboratoryOrderStatus newStatus) {
        this.newStatus = newStatus;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
