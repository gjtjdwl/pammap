package com.ssafy.festival.festival.dto;

import com.ssafy.festival.festival.domain.Spot;

import java.math.BigDecimal;

public record FestivalSpotCreateRequest(
        BigDecimal longitude,
        BigDecimal latitude
) {

    public static Spot toEntity(FestivalSpotCreateRequest request) {
        return Spot.builder()
                .longitude(request.longitude())
                .latitude(request.latitude())
                .build();
    }
}
