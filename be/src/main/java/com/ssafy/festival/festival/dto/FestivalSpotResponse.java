package com.ssafy.festival.festival.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class FestivalSpotResponse {
    private BigDecimal longitude;
    private BigDecimal latitude;

    public static FestivalSpotResponse fromEntity(com.ssafy.festival.festival.model.Spot spot) {
        return new FestivalSpotResponse(
                spot.getLongitude(),
                spot.getLatitude()
        );
    }
}
