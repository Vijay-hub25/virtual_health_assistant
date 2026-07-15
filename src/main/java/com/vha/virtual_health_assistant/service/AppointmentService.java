package com.vha.virtual_health_assistant.service;

import com.vha.virtual_health_assistant.entity.Appointment;
import com.vha.virtual_health_assistant.repository.AppointmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AppointmentService {

    @Autowired
    private AppointmentRepository appointmentRepository;

    // Book Appointment
    public Appointment bookAppointment(Appointment appointment) {
        if (appointment.getStatus() == null || appointment.getStatus().isEmpty()) {
            appointment.setStatus("PENDING");
        }
        return appointmentRepository.save(appointment);
    }

    // Get All Appointments
    public List<Appointment> getAllAppointments() {
        return appointmentRepository.findAll();
    }

    // Get Appointment By ID
    public Appointment getAppointmentById(Long id) {
        return appointmentRepository.findById(id).orElse(null);
    }

    // Get Appointments by Patient ID
    public List<Appointment> getAppointmentsByPatientId(Long patientId) {
        return appointmentRepository.findByPatientId(patientId);
    }

    // Get Appointments by Doctor ID
    public List<Appointment> getAppointmentsByDoctorId(Long doctorId) {
        return appointmentRepository.findByDoctorId(doctorId);
    }

    // Get Appointments by Doctor and Status
    public List<Appointment> getAppointmentsByDoctorAndStatus(Long doctorId, String status) {
        return appointmentRepository.findByDoctorIdAndStatus(doctorId, status);
    }

    // Get Appointments by Patient and Status
    public List<Appointment> getAppointmentsByPatientAndStatus(Long patientId, String status) {
        return appointmentRepository.findByPatientIdAndStatus(patientId, status);
    }

    // Update Status
    public Appointment updateStatus(Long id, String status) {
        Appointment existing = appointmentRepository.findById(id).orElse(null);
        if (existing != null) {
            existing.setStatus(status.toUpperCase());
            return appointmentRepository.save(existing);
        }
        return null;
    }

    // Update Appointment
    public Appointment updateAppointment(Long id, Appointment appointment) {

        Appointment existingAppointment = appointmentRepository.findById(id).orElse(null);

        if (existingAppointment != null) {
            existingAppointment.setPatientName(appointment.getPatientName());
            existingAppointment.setDoctorName(appointment.getDoctorName());
            existingAppointment.setAppointmentDate(appointment.getAppointmentDate());
            existingAppointment.setAppointmentTime(appointment.getAppointmentTime());
            existingAppointment.setSymptoms(appointment.getSymptoms());
            existingAppointment.setStatus(appointment.getStatus());
            existingAppointment.setNotes(appointment.getNotes());
            existingAppointment.setDoctorId(appointment.getDoctorId());
            existingAppointment.setPatientId(appointment.getPatientId());

            return appointmentRepository.save(existingAppointment);
        }

        return null;
    }

    // Delete Appointment
    public String deleteAppointment(Long id) {
        appointmentRepository.deleteById(id);
        return "Appointment deleted successfully";
    }
}