package com.vha.virtual_health_assistant.service;

import com.vha.virtual_health_assistant.dto.LoginRequest;
import com.vha.virtual_health_assistant.dto.LoginResponse;
import com.vha.virtual_health_assistant.dto.RegistrationRequest;
import com.vha.virtual_health_assistant.entity.User;
import com.vha.virtual_health_assistant.entity.Doctor;
import com.vha.virtual_health_assistant.repository.UserRepository;
import com.vha.virtual_health_assistant.repository.DoctorRepository;
import com.vha.virtual_health_assistant.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private PasswordEncoder passwordEncoder;

    // Register User
    public User registerUser(User user) {
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        return userRepository.save(user);
    }

    // Register with Registration Request
    public User register(RegistrationRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setAge(request.getAge());
        user.setGender(request.getGender());
        user.setRole(request.getRole().toUpperCase());

        User savedUser = userRepository.save(user);

        if ("DOCTOR".equalsIgnoreCase(request.getRole())) {
            Doctor doctor = new Doctor();
            doctor.setUserId(savedUser.getId());
            doctor.setName(savedUser.getName());
            doctor.setEmail(savedUser.getEmail());
            doctor.setPhone(savedUser.getPhone());
            doctor.setSpecialization(request.getSpecialization());
            doctor.setQualification(request.getQualification());
            doctor.setExperience(request.getExperience() != null ? request.getExperience() : 0);
            doctor.setHospital(request.getHospital());
            doctor.setMedicalLicenseNumber(request.getMedicalLicenseNumber());
            doctorRepository.save(doctor);
        }

        return savedUser;
    }

    // Get All Users
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // Get User By ID
    public User getUserById(Long id) {
        return userRepository.findById(id).orElse(null);
    }

    // Update User
    public User updateUser(Long id, User user) {
        User existingUser = userRepository.findById(id).orElse(null);

        if (existingUser != null) {
            existingUser.setName(user.getName());
            existingUser.setEmail(user.getEmail());
            if (user.getPassword() != null && !user.getPassword().isEmpty() && !user.getPassword().startsWith("$2a$")) {
                existingUser.setPassword(passwordEncoder.encode(user.getPassword()));
            }
            existingUser.setPhone(user.getPhone());
            existingUser.setAge(user.getAge());
            existingUser.setGender(user.getGender());

            // Update patient profile fields if present
            if (user.getAllergies() != null) existingUser.setAllergies(user.getAllergies());
            if (user.getPastDiseases() != null) existingUser.setPastDiseases(user.getPastDiseases());
            if (user.getChronicDisorders() != null) existingUser.setChronicDisorders(user.getChronicDisorders());
            if (user.getSurgeries() != null) existingUser.setSurgeries(user.getSurgeries());
            if (user.getCurrentMedications() != null) existingUser.setCurrentMedications(user.getCurrentMedications());

            User updated = userRepository.save(existingUser);

            // Keep Doctor details synchronized if the role is Doctor
            if ("DOCTOR".equalsIgnoreCase(updated.getRole())) {
                Doctor doc = doctorRepository.findByUserId(updated.getId());
                if (doc != null) {
                    doc.setName(updated.getName());
                    doc.setEmail(updated.getEmail());
                    doc.setPhone(updated.getPhone());
                    doctorRepository.save(doc);
                }
            }
            return updated;
        }

        return null;
    }

    // Delete User
    public String deleteUser(Long id) {
        User user = userRepository.findById(id).orElse(null);
        if (user != null) {
            if ("DOCTOR".equalsIgnoreCase(user.getRole())) {
                Doctor doc = doctorRepository.findByUserId(user.getId());
                if (doc != null) {
                    doctorRepository.delete(doc);
                }
            }
            userRepository.deleteById(id);
        }
        return "User deleted successfully";
    }

    // Login User returning proper response
    public LoginResponse login(LoginRequest loginRequest) {
        User user = userRepository.findByEmail(loginRequest.getEmail());

        if (user == null) {
            throw new RuntimeException("Invalid Email or Password");
        }

        if (!passwordEncoder.matches(loginRequest.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid Email or Password");
        }

        if (!user.getRole().equalsIgnoreCase(loginRequest.getRole())) {
            throw new RuntimeException("Role mismatch: check role selection");
        }

        String token = jwtUtil.generateToken(user.getEmail());
        
        // If it's a doctor, return the Doctor ID so the client can fetch the doctor's specific records
        Long idToReturn = user.getId();
        if ("DOCTOR".equalsIgnoreCase(user.getRole())) {
            Doctor doc = doctorRepository.findByUserId(user.getId());
            if (doc != null) {
                idToReturn = doc.getId();
            }
        }

        return new LoginResponse(token, user.getRole(), idToReturn, user.getName(), user.getEmail());
    }

    // Legacy Login (for backward compatibility / compilation if needed, but redirects to the updated login)
    public String loginUser(String email, String password) {
        User user = userRepository.findByEmail(email);
        if (user == null || !passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Invalid Email or Password");
        }
        return jwtUtil.generateToken(email);
    }
}