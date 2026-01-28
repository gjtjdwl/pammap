package com.ssafy.festival.festival.dto;

import com.ssafy.festival.festival.domain.Program;
import com.ssafy.festival.festival.domain.enums.ProgramStatus;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;

public record FestivalProgramResponse(
        @Schema(description = "프로그램 ID", example = "10") Long id,
        @Schema(description = "프로그램 제목", example = "개막식") String title,
        @Schema(description = "설명", example = "축제의 시작을 알리는 개막식 공연") String description,
        @Schema(description = "종일 진행 여부", example = "false") boolean allDay,
        @Schema(description = "날짜", example = "2026-09-01") LocalDate date,
        @Schema(description = "시작 시간", example = "18:00:00") LocalTime startTime,
        @Schema(description = "종료 시간", example = "20:00:00") LocalTime endTime,
        @Schema(description = "장소", example = "메인 무대") String location,
        @Schema(description = "현재 진행 여부", example = "ONGOING") ProgramStatus status
        ) {

    public static FestivalProgramResponse fromEntity(Program program) {
        ProgramStatus status;
        LocalDateTime kst = LocalDateTime.now(ZoneId.of("Asia/Seoul"));
        LocalDate programDate = program.getDate();
        LocalTime programStartTime = program.getStartTime();
        LocalTime programEndTime = program.getEndTime();

        if(kst.toLocalDate().isBefore(programDate) ||
           (kst.toLocalDate().isEqual(programDate) && kst.toLocalTime().isBefore(programStartTime))) {
            status = ProgramStatus.UPCOMING;
        } else if(kst.toLocalDate().isAfter(programDate) ||
                  (kst.toLocalDate().isEqual(programDate) && kst.toLocalTime().isAfter(programEndTime))) {
            status = ProgramStatus.COMPLETED;
        } else {
            status = ProgramStatus.ONGOING;
        }

        return new FestivalProgramResponse(
                program.getId(),
                program.getName(),
                program.getDescription(),
                program.isAllDay(),
                program.getDate(),
                program.getStartTime(),
                program.getEndTime(),
                program.getLocation(),
                status
        );
    }
}
