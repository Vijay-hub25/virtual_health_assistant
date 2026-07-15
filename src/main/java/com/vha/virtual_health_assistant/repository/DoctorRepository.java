package com.vha.virtual_health_assistant.repository;

import com.vha.virtual_health_assistant.entity.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DoctorRepository extends JpaRepository<Doctor, Long> {
    Doctor findByEmail(String email);
    Doctor findByUserId(Long userId);
    java.util.List<Doctor> findBySpecializationContainingIgnoreCase(String specialization);
    java.util.List<Doctor> findByNameContainingIgnoreCase(String name);
}