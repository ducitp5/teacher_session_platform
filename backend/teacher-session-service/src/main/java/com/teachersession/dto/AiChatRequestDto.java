package com.teachersession.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AiChatRequestDto {
    @NotBlank(message = "Prompt cannot be empty")
    private String prompt;
    
    private Long sessionId;
    
    private List<String> conversationHistory;
}
