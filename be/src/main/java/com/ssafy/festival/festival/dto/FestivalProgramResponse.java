package com.ssafy.festival.festival.dto;

import com.ssafy.festival.festival.domain.Program;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;
import java.time.LocalTime;

public record FestivalProgramResponse(
        @Schema(description = "프로그램 ID", example = "10") Long id,
        @Schema(description = "프로그램 제목", example = "개막식") String title,
        @Schema(description = "설명", example = "축제의 시작을 알리는 개막식 공연") String description,
        @Schema(description = "종일 진행 여부", example = "false") boolean allDay,
        @Schema(description = "날짜", example = "2026-09-01") LocalDate date,
        @Schema(description = "시작 시간", example = "18:00:00") LocalTime startTime,
        @Schema(description = "종료 시간", example = "20:00:00") LocalTime endTime,
        @Schema(description = "장소", example = "메인 무대") String location) {

    public static FestivalProgramResponse fromEntity(Program program) {
        return new FestivalProgramResponse(
                program.getId(),
                program.getTitle(),
                program.getDescription(),
                program.isAllDay(),
                program.getDate(),
                program.getStartTime(),
                program.getEndTime(),
                program.getLocation());
    }
}
