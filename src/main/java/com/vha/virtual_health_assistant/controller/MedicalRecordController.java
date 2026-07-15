package com.vha.virtual_health_assistant.controller;


import com.vha.virtual_health_assistant.entity.MedicalRecord;
import com.vha.virtual_health_assistant.service.MedicalRecordService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/medical-records")
public class MedicalRecordController {


    @Autowired
    private MedicalRecordService medicalRecordService;



    // POST SAVE RECORD
    @PostMapping
    public MedicalRecord saveRecord(
            @RequestBody MedicalRecord record){

        return medicalRecordService.saveRecord(record);
    }



    // GET ALL RECORDS
    @GetMapping
    public List<MedicalRecord> getAllRecords(){

        return medicalRecordService.getAllRecords();
    }



    // GET BY ID
    @GetMapping("/{id}")
    public MedicalRecord getRecordById(
            @PathVariable Long id){

        return medicalRecordService.getRecordById(id);
    }



    // UPDATE
    @PutMapping("/{id}")
    public MedicalRecord updateRecord(
            @PathVariable Long id,
            @RequestBody MedicalRecord record){

        return medicalRecordService.updateRecord(id, record);
    }



    // DELETE
    @DeleteMapping("/{id}")
    public String deleteRecord(
            @PathVariable Long id){

        return medicalRecordService.deleteRecord(id);
    }

}