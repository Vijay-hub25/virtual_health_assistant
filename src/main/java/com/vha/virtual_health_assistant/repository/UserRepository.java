package com.vha.virtual_health_assistant.repository;

import com.vha.virtual_health_assistant.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    User findByEmail(String email);
    User findByEmailAndRole(String email, String role);
    boolean existsByEmail(String email);
}