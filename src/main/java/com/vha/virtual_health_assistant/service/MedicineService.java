package com.vha.virtual_health_assistant.service;

import com.vha.virtual_health_assistant.entity.Medicine;
import com.vha.virtual_health_assistant.repository.MedicineRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MedicineService {

    @Autowired
    private MedicineRepository medicineRepository;

    // Add Medicine
    public Medicine addMedicine(Medicine medicine) {
        return medicineRepository.save(medicine);
    }

    // Get All Medicines
    public List<Medicine> getAllMedicines() {
        return medicineRepository.findAll();
    }

    // Get Medicine By ID
    public Medicine getMedicineById(Long id) {
        return medicineRepository.findById(id).orElse(null);
    }

    // Update Medicine
    public Medicine updateMedicine(Long id, Medicine medicine) {

        Medicine existingMedicine = medicineRepository.findById(id).orElse(null);

        if (existingMedicine != null) {
            existingMedicine.setMedicineName(medicine.getMedicineName());
            existingMedicine.setDosage(medicine.getDosage());
            existingMedicine.setMorning(medicine.getMorning());
            existingMedicine.setAfternoon(medicine.getAfternoon());
            existingMedicine.setNight(medicine.getNight());
            existingMedicine.setStartDate(medicine.getStartDate());
            existingMedicine.setEndDate(medicine.getEndDate());

            return medicineRepository.save(existingMedicine);
        }

        return null;
    }

    // Delete Medicine
    public String deleteMedicine(Long id) {
        medicineRepository.deleteById(id);
        return "Medicine deleted successfully";
    }
}