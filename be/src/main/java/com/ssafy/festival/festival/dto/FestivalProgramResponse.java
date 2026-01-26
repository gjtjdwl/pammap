package com.ssafy.festival.festival.dto;

import com.ssafy.festival.festival.model.Program;

import java.time.LocalDate;
import java.time.LocalTime;

public record FestivalProgramResponse(
        Long id,
        String title,
        String description,
        boolean allDay,
        LocalDate date,
        LocalTime startTime,
        LocalTime endTime,
        String location) {

    public static FestivalProgramResponse fromEntity(Program program) {
        return new FestivalProgramResponse(
                program.getId(),
                program.getTitle(),
                program.getDescription(),
                program.isAllDay(),
                program.getDate(),
                program.getStartTime(),
                program.getEndTime(),
                program.getLocation()
        );
    }
}
