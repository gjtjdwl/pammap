package com.ssafy.festival.festival.dto;

import com.ssafy.festival.festival.domain.enums.FacilityCategory;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

public record FestivalFacilityCreateRequest(
        String name,
        FacilityCategory category,
        String description,
        LocalTime startTime,
        LocalTime endTime,
        LocalDate startDate,
        LocalDate endDate,
        BigDecimal longitude,
        BigDecimal latitude
) {
}
