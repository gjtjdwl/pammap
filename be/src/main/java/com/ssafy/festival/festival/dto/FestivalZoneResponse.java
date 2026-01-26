package com.ssafy.festival.festival.dto;

import com.ssafy.festival.festival.model.Zone;

import java.util.List;

public record FestivalZoneResponse(
        Long id,
        String name,
        String category,
        List<FestivalSpotResponse> spotList) {

    public static FestivalZoneResponse fromEntity(Zone zone) {
        return new FestivalZoneResponse(
                zone.getId(),
                zone.getName(),
                zone.getDescription(),
                zone.getSpots().stream()
                        .map(FestivalSpotResponse::fromEntity)
                        .toList()
        );
    }
}
