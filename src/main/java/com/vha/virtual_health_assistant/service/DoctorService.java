package com.vha.virtual_health_assistant.service;

import com.vha.virtual_health_assistant.entity.Doctor;
import com.vha.virtual_health_assistant.repository.DoctorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DoctorService {

    @Autowired
    private DoctorRepository doctorRepository;

    // Register Doctor
    public Doctor registerDoctor(Doctor doctor) {
        return doctorRepository.save(doctor);
    }

    // Get All Doctors
    public List<Doctor> getAllDoctors() {
        return doctorRepository.findAll();
    }

    // Get Doctor By ID
    public Doctor getDoctorById(Long id) {
        return doctorRepository.findById(id).orElse(null);
    }

    // Get Doctor By User ID
    public Doctor getDoctorByUserId(Long userId) {
        return doctorRepository.findByUserId(userId);
    }

    // Search by specialization
    public List<Doctor> searchBySpecialization(String specialization) {
        return doctorRepository.findBySpecializationContainingIgnoreCase(specialization);
    }

    // Search by name
    public List<Doctor> searchByName(String name) {
        return doctorRepository.findByNameContainingIgnoreCase(name);
    }

    // Update Doctor
    public Doctor updateDoctor(Long id, Doctor doctor) {

        Doctor existingDoctor = doctorRepository.findById(id).orElse(null);

        if (existingDoctor != null) {
            existingDoctor.setName(doctor.getName());
            existingDoctor.setSpecialization(doctor.getSpecialization());
            existingDoctor.setQualification(doctor.getQualification());
            existingDoctor.setExperience(doctor.getExperience());
            existingDoctor.setPhone(doctor.getPhone());
            existingDoctor.setEmail(doctor.getEmail());
            existingDoctor.setHospital(doctor.getHospital());
            existingDoctor.setMedicalLicenseNumber(doctor.getMedicalLicenseNumber());

            return doctorRepository.save(existingDoctor);
        }

        return null;
    }

    // Delete Doctor
    public String deleteDoctor(Long id) {
        doctorRepository.deleteById(id);
        return "Doctor deleted successfully";
    }
}