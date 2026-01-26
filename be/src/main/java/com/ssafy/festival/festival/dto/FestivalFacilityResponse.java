package com.ssafy.festival.festival.dto;

import com.ssafy.festival.festival.model.Facility;
import com.ssafy.festival.festival.model.enums.FacilityCategory;
import jakarta.persistence.Column;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class FestivalFacilityResponse {
    private String name;
    private FacilityCategory category;
    private String content;

    private LocalTime startTime;
    private LocalTime endTime;
    private LocalDate startDate;
    private LocalDate endDate;

    @Column(precision = 17, scale = 14)
    private BigDecimal longitude;

    @Column(precision = 17, scale = 14)
    private BigDecimal latitude;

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
