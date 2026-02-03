package com.ssafy.festival.festival.dto;

import com.ssafy.festival.festival.domain.Festival;
import com.ssafy.festival.festival.domain.Zone;

import java.util.List;

public record FestivalZoneCreateRequest(
        String name,
        String description,
        List<FestivalSpotCreateRequest> spots
) {

    public static Zone toEntity(FestivalZoneCreateRequest request) {
        Zone zone = Zone.builder()
                .name(request.name())
                .description(request.description())
                .build();
        for (FestivalSpotCreateRequest spotRequest : request.spots()) {
            zone.addSpot(FestivalSpotCreateRequest.toEntity(spotRequest));
        }
        return zone;
    }
}
