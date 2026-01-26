package com.ssafy.festival.festival.dto;

import java.math.BigDecimal;

public record FestivalSpotResponse(
        BigDecimal longitude,
        BigDecimal latitude) {

    public static FestivalSpotResponse fromEntity(com.ssafy.festival.festival.model.Spot spot) {
        return new FestivalSpotResponse(
                spot.getLongitude(),
                spot.getLatitude()
        );
    }
}
