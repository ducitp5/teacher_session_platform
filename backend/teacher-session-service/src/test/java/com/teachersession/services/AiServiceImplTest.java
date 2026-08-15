package com.teachersession.services;

import com.teachersession.dto.AiChatRequestDto;
import com.teachersession.dto.AiChatResponseDto;
import com.teachersession.dto.AiSessionGenerateRequestDto;
import com.teachersession.dto.AiSessionGenerateResponseDto;
import com.teachersession.services.impl.AiServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class AiServiceImplTest {

    private AiServiceImpl aiService;

    @BeforeEach
    void setUp() {
        // Initialize without Spring AI ChatClient to test fallback mode
        aiService = new AiServiceImpl(null);
    }

    @Test
    @DisplayName("Should generate fallback session details when ChatClient is null")
    void generateSessionDetails_fallback() {
        AiSessionGenerateRequestDto request = AiSessionGenerateRequestDto.builder()
                .topic("Spring Boot Microservices")
                .targetAudience("Intermediate Developers")
                .level("Intermediate")
                .sessionType("ONLINE")
                .build();

        AiSessionGenerateResponseDto response = aiService.generateSessionDetails(request);

        assertNotNull(response);
        assertNotNull(response.getTitle());
        assertTrue(response.getTitle().contains("Spring Boot Microservices"));
        assertNotNull(response.getSuggestedPrice());
        assertNotNull(response.getSessionOutline());
    }

    @Test
    @DisplayName("Should return fallback chat response when ChatClient is null")
    void chatWithAi_fallback() {
        AiChatRequestDto request = AiChatRequestDto.builder()
                .prompt("What is this course about?")
                .build();

        AiChatResponseDto response = aiService.chatWithAi(request);

        assertNotNull(response);
        assertNotNull(response.getReply());
        assertNotNull(response.getSuggestedFollowUps());
    }
}
