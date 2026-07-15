package com.vha.virtual_health_assistant.service;

import com.vha.virtual_health_assistant.entity.MedicalRecord;
import com.vha.virtual_health_assistant.repository.MedicalRecordRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MedicalRecordService {


    @Autowired
    private MedicalRecordRepository medicalRecordRepository;


    // CREATE
    public MedicalRecord saveRecord(MedicalRecord record){

        return medicalRecordRepository.save(record);
    }


    // GET ALL RECORDS
    public List<MedicalRecord> getAllRecords(){

        return medicalRecordRepository.findAll();
    }


    // GET RECORD BY ID
    public MedicalRecord getRecordById(Long id){

        return medicalRecordRepository.findById(id)
                .orElse(null);
    }


    // UPDATE RECORD
    public MedicalRecord updateRecord(Long id, MedicalRecord record){

        MedicalRecord existingRecord =
                medicalRecordRepository.findById(id)
                        .orElse(null);


        if(existingRecord != null){

            existingRecord.setPatientName(record.getPatientName());
            existingRecord.setDisease(record.getDisease());
            existingRecord.setDiagnosis(record.getDiagnosis());
            existingRecord.setPrescription(record.getPrescription());
            existingRecord.setDoctorName(record.getDoctorName());
            existingRecord.setVisitDate(record.getVisitDate());


            return medicalRecordRepository.save(existingRecord);
        }


        return null;
    }


    // DELETE RECORD
    public String deleteRecord(Long id){

        medicalRecordRepository.deleteById(id);

        return "Medical Record Deleted Successfully";
    }

}