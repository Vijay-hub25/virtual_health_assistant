package com.vha.virtual_health_assistant.controller;

import com.vha.virtual_health_assistant.dto.LoginRequest;
import com.vha.virtual_health_assistant.dto.LoginResponse;
import com.vha.virtual_health_assistant.dto.RegistrationRequest;
import com.vha.virtual_health_assistant.entity.User;
import com.vha.virtual_health_assistant.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/users")
public class UserController {

    @Autowired
    private UserService userService;

    // Register User using RegistrationRequest
    @PostMapping("/register")
    public User registerUser(@Valid @RequestBody RegistrationRequest request) {
        return userService.register(request);
    }

    // Get All Users
    @GetMapping
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }

    // Get User By ID
    @GetMapping("/{id}")
    public User getUserById(@PathVariable Long id) {
        return userService.getUserById(id);
    }

    // Update User
    @PutMapping("/{id}")
    public User updateUser(@PathVariable Long id,
                           @Valid @RequestBody User user) {
        return userService.updateUser(id, user);
    }

    // Delete User
    @DeleteMapping("/{id}")
    public String deleteUser(@PathVariable Long id) {
        return userService.deleteUser(id);
    }

    // Login User returning LoginResponse
    @PostMapping("/login")
    public LoginResponse loginUser(@RequestBody LoginRequest loginRequest) {
        return userService.login(loginRequest);
    }
}