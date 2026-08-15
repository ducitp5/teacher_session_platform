package com.teachersession.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AiSessionGenerateResponseDto {
    private String title;
    private String description;
    private String subject;
    private BigDecimal suggestedPrice;
    private Integer suggestedMaxStudents;
    private Integer suggestedDurationMinutes;
    private List<String> sessionOutline;
}
