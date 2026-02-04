package com.ssafy.festival.ai.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

public record ExtractionResponse(
        @Schema(description = "추출된 프로그램 목록") List<AiProgramDto> programs,

        @Schema(description = "응답 메시지", example = "Success") String message) {
}
