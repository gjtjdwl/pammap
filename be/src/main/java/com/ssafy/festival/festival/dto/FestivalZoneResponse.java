package com.ssafy.festival.festival.dto;

import com.ssafy.festival.festival.domain.Zone;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

public record FestivalZoneResponse(
        @Schema(description = "존(Zone) ID", example = "1") Long id,
        @Schema(description = "존 이름", example = "먹거리 존") String name,
        @Schema(description = "카테고리/설명", example = "FOOD") String category,
        @Schema(description = "해당 존의 스팟 목록") List<FestivalSpotResponse> spotList) {

    public static FestivalZoneResponse fromEntity(Zone zone) {
        return new FestivalZoneResponse(
                zone.getId(),
                zone.getName(),
                zone.getDescription(),
                zone.getSpots().stream()
                        .map(FestivalSpotResponse::fromEntity)
                        .toList());
    }
}
