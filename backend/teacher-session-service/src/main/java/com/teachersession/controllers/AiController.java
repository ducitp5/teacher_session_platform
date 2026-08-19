package com.teachersession.controllers;

import com.teachersession.dto.AiChatRequestDto;
import com.teachersession.dto.AiChatResponseDto;
import com.teachersession.dto.AiSessionGenerateRequestDto;
import com.teachersession.dto.AiSessionGenerateResponseDto;
import com.teachersession.services.AiService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AiController {

    private final AiService aiService;

    @PostMapping("/generate-session")
    public ResponseEntity<AiSessionGenerateResponseDto> generateSession(@Valid @RequestBody AiSessionGenerateRequestDto aiSessionGenerateRequestDto) {
        AiSessionGenerateResponseDto response = aiService.generateSessionDetails(aiSessionGenerateRequestDto);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/chat")
    public ResponseEntity<AiChatResponseDto> chat(@Valid @RequestBody AiChatRequestDto aiChatRequestDto) {
        AiChatResponseDto response = aiService.chatWithAi(aiChatRequestDto);
        return ResponseEntity.ok(response);
    }
}
