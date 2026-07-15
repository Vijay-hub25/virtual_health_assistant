package com.vha.virtual_health_assistant.repository;

import com.vha.virtual_health_assistant.entity.Medicine;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MedicineRepository extends JpaRepository<Medicine, Long> {
    List<Medicine> findByPatientId(Long patientId);
    List<Medicine> findByDoctorId(Long doctorId);
    List<Medicine> findByPrescriptionId(Long prescriptionId);
}