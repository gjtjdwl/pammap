package com.ssafy.festival.festival.dto;

import com.ssafy.festival.festival.model.Zone;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class FestivalZoneResponse {
    private Long id;
    private String name;
    private String category;
    private List<FestivalSpotResponse> spotList;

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
