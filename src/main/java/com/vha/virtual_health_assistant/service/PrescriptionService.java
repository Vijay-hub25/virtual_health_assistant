package com.vha.virtual_health_assistant.service;

import com.vha.virtual_health_assistant.entity.Prescription;
import com.vha.virtual_health_assistant.entity.Medicine;
import com.vha.virtual_health_assistant.repository.PrescriptionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PrescriptionService {

    @Autowired
    private PrescriptionRepository prescriptionRepository;

    // Create a prescription
    public Prescription savePrescription(Prescription prescription) {
        if (prescription.getMedicines() != null) {
            for (Medicine medicine : prescription.getMedicines()) {
                medicine.setPrescription(prescription);
                medicine.setPatientId(prescription.getPatientId());
                medicine.setDoctorId(prescription.getDoctorId());
            }
        }
        return prescriptionRepository.save(prescription);
    }

    // Get All Prescriptions
    public List<Prescription> getAllPrescriptions() {
        return prescriptionRepository.findAll();
    }

    // Get Prescription By ID
    public Prescription getPrescriptionById(Long id) {
        return prescriptionRepository.findById(id).orElse(null);
    }

    // Get Prescriptions By Patient ID
    public List<Prescription> getPrescriptionsByPatientId(Long patientId) {
        return prescriptionRepository.findByPatientId(patientId);
    }

    // Get Prescriptions By Doctor ID
    public List<Prescription> getPrescriptionsByDoctorId(Long doctorId) {
        return prescriptionRepository.findByDoctorId(doctorId);
    }

    // Delete Prescription
    public String deletePrescription(Long id) {
        prescriptionRepository.deleteById(id);
        return "Prescription deleted successfully";
    }
}
