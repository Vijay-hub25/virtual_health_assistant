package com.vha.virtual_health_assistant.entity;

public class ChatResponse {

    private String reply;


    public ChatResponse(String reply) {
        this.reply = reply;
    }


    public String getReply() {
        return reply;
    }


    public void setReply(String reply) {
        this.reply = reply;
    }
}