package com.ssafy.festival.festival.dto;

import com.ssafy.festival.festival.domain.Facility;
import com.ssafy.festival.festival.domain.enums.FacilityCategory;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

public record FestivalFacilityResponse(
        @Schema(description = "편의시설 ID", example = "1") Long id,
        @Schema(description = "편의시설 이름", example = "제1주차장") String name,
        @Schema(description = "카테고리", example = "PARKING") FacilityCategory category,
        @Schema(description = "내용/설명", example = "무료 주차 가능") String content,
        @Schema(description = "운영 시작 시간", example = "09:00:00") LocalTime startTime,
        @Schema(description = "운영 종료 시간", example = "22:00:00") LocalTime endTime,
        @Schema(description = "운영 시작일", example = "2026-09-01") LocalDate startDate,
        @Schema(description = "운영 종료일", example = "2026-09-09") LocalDate endDate,
        @Schema(description = "경도", example = "127.6608") BigDecimal longitude,
        @Schema(description = "위도", example = "36.0093") BigDecimal latitude) {

    public static FestivalFacilityResponse from(Facility facility) {
        return new FestivalFacilityResponse(
                facility.getId(),
                facility.getName(),
                facility.getCategory(),
                facility.getDescription(),
                facility.getStartTime(),
                facility.getEndTime(),
                facility.getStartDate(),
                facility.getEndDate(),
                facility.getLongitude(),
                facility.getLatitude());
    }
}
