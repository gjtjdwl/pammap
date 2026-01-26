package com.ssafy.festival.festival.dto;

import com.ssafy.festival.festival.model.Facility;
import com.ssafy.festival.festival.model.enums.FacilityCategory;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;


public record FestivalFacilityResponse(
        String name,
        FacilityCategory category,
        String content,
        LocalTime startTime,
        LocalTime endTime,
        LocalDate startDate,
        LocalDate endDate,
        BigDecimal longitude,
        BigDecimal latitude) {

    public static FestivalFacilityResponse fromEntity(Facility facility) {
        return new FestivalFacilityResponse(
                facility.getName(),
                facility.getCategory(),
                facility.getContent(),
                facility.getStartTime(),
                facility.getEndTime(),
                facility.getStartDate(),
                facility.getEndDate(),
                facility.getLongitude(),
                facility.getLatitude()
        );
    }
}
