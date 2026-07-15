package com.vha.virtual_health_assistant.service;

import com.vha.virtual_health_assistant.entity.ChatResponse;
import com.vha.virtual_health_assistant.entity.User;
import com.vha.virtual_health_assistant.entity.Appointment;
import com.vha.virtual_health_assistant.entity.Prescription;
import com.vha.virtual_health_assistant.repository.UserRepository;
import com.vha.virtual_health_assistant.repository.AppointmentRepository;
import com.vha.virtual_health_assistant.repository.PrescriptionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AIChatService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private PrescriptionRepository prescriptionRepository;

    // Legacy method for compilation compatibility
    public ChatResponse getReply(String message) {
        return new ChatResponse("Consult a doctor for advice.");
    }

    // Dynamic, personalized conversational AI
    public ChatResponse getPersonalizedReply(String message, String email) {
        User user = userRepository.findByEmail(email);
        if (user == null) {
            return new ChatResponse("Hello! I am your AI Health Assistant. How can I help you today?");
        }

        String msgLower = message.toLowerCase();
        StringBuilder reply = new StringBuilder();

        // 1. Personalized Greeting
        reply.append(String.format("Hello %s, as your Virtual Health Assistant, I've analyzed your profile (%d-year-old %s) to give you customized guidance.\n\n",
                user.getName(), user.getAge() != null ? user.getAge() : 30, user.getGender() != null ? user.getGender() : "Patient"));

        // Load Patient Health Details
        String allergies = (user.getAllergies() != null && !user.getAllergies().isEmpty()) ? user.getAllergies() : "None reported";
        String chronic = (user.getChronicDisorders() != null && !user.getChronicDisorders().isEmpty()) ? user.getChronicDisorders() : "None reported";
        String meds = (user.getCurrentMedications() != null && !user.getCurrentMedications().isEmpty()) ? user.getCurrentMedications() : "None reported";

        // Check for Emergency
        if (msgLower.contains("emergency") || msgLower.contains("chest pain") || msgLower.contains("breathing difficulty") || msgLower.contains("accident") || msgLower.contains("stroke")) {
            reply.append("🚨 **EMERGENCY GUIDANCE:** Your symptoms could indicate a serious medical emergency. Please IMMEDIATELY call emergency services (e.g., 911 or your local emergency line). Avoid self-medicating and try to remain calm while help is on the way.");
            return new ChatResponse(reply.toString());
        }

        // 2. Symptom Checker & Diagnosis Help
        if (msgLower.contains("fever") || msgLower.contains("cough") || msgLower.contains("headache") || msgLower.contains("pain") || msgLower.contains("symptom") || msgLower.contains("sick")) {
            reply.append("🤒 **Symptom Assessment:**\n");
            if (msgLower.contains("fever")) {
                reply.append("- Fever can indicate your body is fighting an infection. Stay hydrated, rest, and monitor your temperature. ");
            } else if (msgLower.contains("headache")) {
                reply.append("- Tension or dehydration may cause headaches. Rest in a quiet, dark room and drink water. ");
            } else {
                reply.append("- It looks like you're experiencing some physical discomfort. ");
            }

            // Cross-reference with allergies & disorders
            if (!allergies.equalsIgnoreCase("None reported")) {
                reply.append(String.format("\n*Allergy Alert:* Please remember you have documented allergies to **%s**. Ensure any over-the-counter medicine you take does not trigger these allergies.\n", allergies));
            }
            if (!chronic.equalsIgnoreCase("None reported")) {
                reply.append(String.format("*Pre-existing Condition Alert:* Because of your history of **%s**, certain symptoms should be monitored more closely. Please contact your physician if symptoms persist.\n", chronic));
            }
            reply.append("\n*Recommendation:* Monitor your symptoms closely. If they worsen or don't improve in 48 hours, schedule an appointment with a doctor.");
        }

        // 3. Medicine Reminders & Profile Check
        else if (msgLower.contains("medicine") || msgLower.contains("medication") || msgLower.contains("pill") || msgLower.contains("reminder") || msgLower.contains("drug")) {
            reply.append("💊 **Medication Summary & Reminders:**\n");
            reply.append(String.format("- **Active Medications in Profile:** %s\n", meds));

            List<Prescription> prescriptions = prescriptionRepository.findByPatientId(user.getId());
            if (!prescriptions.isEmpty()) {
                Prescription latest = prescriptions.get(prescriptions.size() - 1);
                reply.append(String.format("- **Latest Digital Prescription (from Dr. %s):**\n", latest.getDoctorName()));
                latest.getMedicines().forEach(m -> {
                    reply.append(String.format("  • %s - Dosage: %s, Duration: %s (Instructions: %s)\n",
                            m.getMedicineName(), m.getDosage(), m.getDuration(), m.getInstructions() != null ? m.getInstructions() : "take as directed"));
                });
            } else {
                reply.append("- You do not have any digital prescriptions registered in our system yet.\n");
            }

            if (!allergies.equalsIgnoreCase("None reported")) {
                reply.append(String.format("\n⚠️ *Safety Note:* Double check that none of these conflict with your documented allergy to **%s**.", allergies));
            }
        }

        // 4. Appointment Details
        else if (msgLower.contains("appointment") || msgLower.contains("doctor") || msgLower.contains("schedule") || msgLower.contains("visit")) {
            reply.append("📅 **Appointment Status & Scheduler:**\n");
            List<Appointment> appointments = appointmentRepository.findByPatientId(user.getId());
            List<Appointment> upcoming = appointments.stream()
                    .filter(a -> !"CANCELLED".equalsIgnoreCase(a.getStatus()) && !"COMPLETED".equalsIgnoreCase(a.getStatus()))
                    .collect(Collectors.toList());

            if (!upcoming.isEmpty()) {
                reply.append("Here are your upcoming appointments:\n");
                upcoming.forEach(a -> {
                    reply.append(String.format("- Dr. %s on %s at %s (Status: **%s**)\n",
                            a.getDoctorName(), a.getAppointmentDate(), a.getAppointmentTime(), a.getStatus()));
                });
            } else {
                reply.append("- You have no active upcoming appointments. Go to the 'Book Appointment' directory to schedule a visit with one of our specialists.");
            }
        }

        // 5. Diet & Nutrition
        else if (msgLower.contains("diet") || msgLower.contains("eat") || msgLower.contains("food") || msgLower.contains("nutrition") || msgLower.contains("recipe") || msgLower.contains("weight")) {
            reply.append("🥗 **Personalized Diet & Nutrition Recommendations:**\n");
            if (chronic.toLowerCase().contains("diabetes") || chronic.toLowerCase().contains("sugar")) {
                reply.append("- Since you have a history of diabetes/blood sugar conditions, limit simple sugars, processed grains, and sweetened beverages. Prioritize lean proteins, healthy fats, and high-fiber foods.\n");
            } else if (chronic.toLowerCase().contains("hypertension") || chronic.toLowerCase().contains("blood pressure") || chronic.toLowerCase().contains("heart")) {
                reply.append("- To support cardiovascular health, adhere to a low-sodium diet (under 1,500mg/day). Incorporate leafy greens, potassium-rich foods like bananas, and whole grains.\n");
            } else {
                reply.append("- Maintain a balanced intake of leafy greens, proteins (fish, chicken, beans), and complex carbohydrates. Keep hydrated by drinking at least 2.5 liters of water daily.\n");
            }
            if (!allergies.equalsIgnoreCase("None reported")) {
                reply.append(String.format("⚠️ *Warning:* Avoid foods containing elements related to your allergen: **%s**.\n", allergies));
            }
        }

        // 6. Exercise & Lifestyle Guidance
        else if (msgLower.contains("exercise") || msgLower.contains("workout") || msgLower.contains("gym") || msgLower.contains("lifestyle") || msgLower.contains("run") || msgLower.contains("fitness")) {
            reply.append("🏃 **Lifestyle & Physical Exercise Recommendations:**\n");
            if (chronic.toLowerCase().contains("heart") || chronic.toLowerCase().contains("hypertension")) {
                reply.append("- Engage in moderate-intensity activities (brisk walking, light cycling) for 150 minutes per week. Avoid heavy weightlifting without your cardiologist's clearance.\n");
            } else if (chronic.toLowerCase().contains("asthma") || chronic.toLowerCase().contains("lung")) {
                reply.append("- Keep your rescue inhaler nearby during exercise. Focus on controlled aerobic activities and stop if you experience chest tightness.\n");
            } else {
                reply.append("- Aim for a mix of cardiovascular exercise (running, swimming) and strength training 3-4 days a week. Ensure proper warm-up and cool-down sessions.\n");
            }
        }

        // 7. Report Explanation or general support
        else {
            reply.append("💡 **General Health Guidance:**\n")
                 .append("I am trained to support you with:\n")
                 .append("• Checking your symptoms (e.g. fever, headaches)\n")
                 .append("• Managing medicine reminders & checking prescriptions\n")
                 .append("• Viewing appointments\n")
                 .append("• Personalized diet, exercise, and lifestyle suggestions\n\n")
                 .append("How can I assist you with your health goals today?");
        }

        return new ChatResponse(reply.toString());
    }
}