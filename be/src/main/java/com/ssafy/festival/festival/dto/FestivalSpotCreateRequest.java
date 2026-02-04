package com.ssafy.festival.festival.dto;

import com.ssafy.festival.festival.domain.Spot;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;

public record FestivalSpotCreateRequest(
        @Schema(description = "경도", example = "127.6608")
        BigDecimal longitude,
        @Schema(description = "위도", example = "36.0093")
        BigDecimal latitude
) {

    public static Spot toEntity(FestivalSpotCreateRequest request) {
        return Spot.builder()
                .longitude(request.longitude())
                .latitude(request.latitude())
                .build();
    }
}
