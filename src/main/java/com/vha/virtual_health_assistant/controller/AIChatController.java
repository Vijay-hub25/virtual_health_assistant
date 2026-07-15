package com.vha.virtual_health_assistant.controller;

import com.vha.virtual_health_assistant.entity.ChatRequest;
import com.vha.virtual_health_assistant.entity.ChatResponse;
import com.vha.virtual_health_assistant.service.AIChatService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/chat")
public class AIChatController {

    @Autowired
    private AIChatService aiChatService;

    @PostMapping
    public ChatResponse chat(@RequestBody ChatRequest request) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        return aiChatService.getPersonalizedReply(request.getMessage(), email);
    }
}