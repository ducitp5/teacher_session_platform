package com.teachersession.services.impl;

import com.teachersession.dto.AiChatRequestDto;
import com.teachersession.dto.AiChatResponseDto;
import com.teachersession.dto.AiSessionGenerateRequestDto;
import com.teachersession.dto.AiSessionGenerateResponseDto;
import com.teachersession.services.AiService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
public class AiServiceImpl implements AiService {

    private final ChatClient chatClient;

    @Autowired
    public AiServiceImpl(@Autowired(required = false) ChatClient.Builder chatClientBuilder) {
        if (chatClientBuilder != null) {
            this.chatClient = chatClientBuilder.build();
        } else {
            this.chatClient = null;
        }
    }

    @Override
    public AiSessionGenerateResponseDto generateSessionDetails(AiSessionGenerateRequestDto aiSessionGenerateRequestDto) {

        if (chatClient == null) {
            log.warn("Spring AI ChatClient is not initialized. Using fallback generator.");
            return buildFallbackSessionDetails(aiSessionGenerateRequestDto);
        }

        try {
            String promptText = String.format(
                    "You are an expert curriculum designer for a teaching platform. Generate a comprehensive teaching session draft.\n" +
                    "Topic: %s" +
                    "\nTarget Audience: %s" +
                    "\nLevel: %s" +
                    "\nSession Type: %s" +
                    "\nAdditional Notes: %s" +
                    "\n\n" +
                    "Return a JSON object containing: title, description, subject, suggestedPrice (number), suggestedMaxStudents (number), suggestedDurationMinutes (number), and sessionOutline (array of strings)."
                    ,
                    aiSessionGenerateRequestDto.getTopic(),
                    aiSessionGenerateRequestDto.getTargetAudience() != null ? aiSessionGenerateRequestDto.getTargetAudience() : "General Students",
                    aiSessionGenerateRequestDto.getLevel() != null ? aiSessionGenerateRequestDto.getLevel() : "All Levels",
                    aiSessionGenerateRequestDto.getSessionType() != null ? aiSessionGenerateRequestDto.getSessionType() : "ONLINE",
                    aiSessionGenerateRequestDto.getAdditionalNotes() != null ? aiSessionGenerateRequestDto.getAdditionalNotes() : "None"
            );

            AiSessionGenerateResponseDto aiSessionGenerateResponseDto = chatClient.prompt()
                    .user(promptText)
                    .call()
                    .entity(AiSessionGenerateResponseDto.class);

            if (aiSessionGenerateResponseDto != null) {
                return aiSessionGenerateResponseDto;
            }
        } catch (Exception e) {
            log.error("Failed to generate session details via Spring AI Gemini API: {}", e.getMessage(), e);
        }

        return buildFallbackSessionDetails(aiSessionGenerateRequestDto);
    }

    @Override
    public AiChatResponseDto chatWithAi(AiChatRequestDto request) {
        if (chatClient == null) {
            return AiChatResponseDto.builder()
                    .reply("AI assistant is currently offline or API key is not configured. Please set GEMINI_API_KEY in your environment.")
                    .suggestedFollowUps(List.of("How do I configure GEMINI_API_KEY?", "Tell me about this session."))
                    .build();
        }

        try {
            String systemInstruction = "You are a helpful AI Learning Assistant for the Teacher Session Platform. " +
                    "Provide clear, concise, and helpful responses to students and teachers.";

            String prompt = systemInstruction + "\nUser Question: " + request.getPrompt();

            String reply = chatClient.prompt()
                    .user(prompt)
                    .call()
                    .content();

            List<String> followUps = List.of(
                    "Can you elaborate further?",
                    "What prerequisites do I need for this subject?",
                    "How can I prepare for this session?"
            );

            return AiChatResponseDto.builder()
                    .reply(reply)
                    .suggestedFollowUps(followUps)
                    .build();
        } catch (Exception e) {
            log.error("AI chat call failed: {}", e.getMessage(), e);
            return AiChatResponseDto.builder()
                    .reply("Sorry, I encountered an error communicating with the AI service. Details: " + e.getMessage())
                    .suggestedFollowUps(List.of("Try again later"))
                    .build();
        }
    }

    private AiSessionGenerateResponseDto buildFallbackSessionDetails(AiSessionGenerateRequestDto request) {
        List<String> defaultOutline = new ArrayList<>();
        defaultOutline.add("Module 1: Introduction to " + request.getTopic());
        defaultOutline.add("Module 2: Core Concepts & Practical Fundamentals");
        defaultOutline.add("Module 3: Hands-on Exercises & Real-World Examples");
        defaultOutline.add("Module 4: Q&A and Next Steps");

        return AiSessionGenerateResponseDto.builder()
                .title("Mastering " + request.getTopic())
                .description("An intensive session covering " + request.getTopic() + " designed for " +
                        (request.getTargetAudience() != null ? request.getTargetAudience() : "all learners") + ".")
                .subject(request.getTopic())
                .suggestedPrice(new BigDecimal("49.99"))
                .suggestedMaxStudents(20)
                .suggestedDurationMinutes(90)
                .sessionOutline(defaultOutline)
                .build();
    }
}
