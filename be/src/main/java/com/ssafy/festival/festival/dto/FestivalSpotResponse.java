package com.ssafy.festival.festival.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;

import com.ssafy.festival.festival.domain.Spot;

public record FestivalSpotResponse(
        @Schema(description = "경도", example = "127.6608") BigDecimal longitude,
        @Schema(description = "위도", example = "36.0093") BigDecimal latitude) {

    public static FestivalSpotResponse from(Spot spot) {
        return new FestivalSpotResponse(
                spot.getLongitude(),
                spot.getLatitude());
    }
}
