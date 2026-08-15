package com.teachersession.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AiSessionGenerateRequestDto {
    @NotBlank(message = "Topic is required")
    private String topic;
    
    private String targetAudience;
    
    private String level;
    
    private String sessionType;
    
    private String additionalNotes;
}
