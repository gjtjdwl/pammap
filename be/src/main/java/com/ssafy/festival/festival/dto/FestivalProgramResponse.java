package com.ssafy.festival.festival.dto;

import com.ssafy.festival.festival.model.Festival;
import com.ssafy.festival.festival.model.Program;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class FestivalProgramResponse {

    private Long id;
    private String title;
    private String description;
    private boolean allDay;
    private LocalDate date;
    private LocalTime startTime;
    private LocalTime endTime;
    private String location;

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
