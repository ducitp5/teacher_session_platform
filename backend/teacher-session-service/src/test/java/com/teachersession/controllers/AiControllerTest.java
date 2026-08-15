package com.teachersession.controllers;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.teachersession.dto.AiChatRequestDto;
import com.teachersession.dto.AiChatResponseDto;
import com.teachersession.dto.AiSessionGenerateRequestDto;
import com.teachersession.dto.AiSessionGenerateResponseDto;
import com.teachersession.services.AiService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class AiControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private AiService aiService;

    @Test
    @DisplayName("POST /api/ai/generate-session should return 200 OK and generated session")
    void generateSession_success() throws Exception {
        AiSessionGenerateRequestDto request = AiSessionGenerateRequestDto.builder()
                .topic("Java 17 Features")
                .level("Intermediate")
                .build();

        AiSessionGenerateResponseDto mockResponse = AiSessionGenerateResponseDto.builder()
                .title("Mastering Java 17")
                .description("In-depth course on Java 17 sealed classes and records.")
                .subject("Java")
                .suggestedPrice(new BigDecimal("50.00"))
                .suggestedMaxStudents(15)
                .suggestedDurationMinutes(60)
                .sessionOutline(List.of("Intro", "Records", "Sealed Classes"))
                .build();

        Mockito.when(aiService.generateSessionDetails(any(AiSessionGenerateRequestDto.class)))
                .thenReturn(mockResponse);

        mockMvc.perform(post("/api/ai/generate-session")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Mastering Java 17"))
                .andExpect(jsonPath("$.subject").value("Java"));
    }

    @Test
    @DisplayName("POST /api/ai/chat should return 200 OK and reply")
    void chat_success() throws Exception {
        AiChatRequestDto request = AiChatRequestDto.builder()
                .prompt("Hello AI")
                .build();

        AiChatResponseDto mockResponse = AiChatResponseDto.builder()
                .reply("Hello! How can I help you today?")
                .suggestedFollowUps(List.of("Tell me more"))
                .build();

        Mockito.when(aiService.chatWithAi(any(AiChatRequestDto.class)))
                .thenReturn(mockResponse);

        mockMvc.perform(post("/api/ai/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.reply").value("Hello! How can I help you today?"));
    }
}
