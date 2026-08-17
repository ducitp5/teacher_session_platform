package com.teachersession.services;

import com.teachersession.dto.AiChatRequestDto;
import com.teachersession.dto.AiChatResponseDto;
import com.teachersession.dto.AiSessionGenerateRequestDto;
import com.teachersession.dto.AiSessionGenerateResponseDto;

public interface AiService {

    AiSessionGenerateResponseDto generateSessionDetails(AiSessionGenerateRequestDto request);

    AiChatResponseDto chatWithAi(AiChatRequestDto request);

}
