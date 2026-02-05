package com.ssafy.festival.ai.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;

import io.swagger.v3.oas.annotations.media.Schema;

public record AiProgramDto(
                @Schema(description = "축제 ID", example = "1") Long festivalId,

                @Schema(description = "프로그램 이름", example = "개막식") @JsonProperty("name") @JsonAlias("title") String title,

                @Schema(description = "프로그램 설명", example = "화려한 불꽃놀이와 함께하는 개막식") String description,

                @Schema(description = "하루 종일 진행 여부", example = "false") boolean allDay,

                @Schema(description = "날짜 (YYYY-MM-DD)", example = "2024-10-01") String date,

                @Schema(description = "시작 시간 (HH:MM:SS)", example = "18:00:00") String startTime,

                @Schema(description = "종료 시간 (HH:MM:SS)", example = "20:00:00") String endTime,

                @Schema(description = "장소", example = "중앙 광장") String location) {
}
