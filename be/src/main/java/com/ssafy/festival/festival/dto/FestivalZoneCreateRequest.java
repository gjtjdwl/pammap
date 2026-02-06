package com.ssafy.festival.festival.dto;

import com.ssafy.festival.festival.domain.Festival;
import com.ssafy.festival.festival.domain.Zone;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

public record FestivalZoneCreateRequest(
        @Schema(description = "구역 이름", example = "음식존")
        String name,
        @Schema(description = "구역 설명", example = "다양한 음식을 즐길 수 있는 구역입니다.")
        String description,
        @Schema(description = "구역 색상", example = "#FF5733")
        String color,

        @Schema(description = "구역 내 스팟 리스트")
        List<FestivalSpotCreateRequest> spots
) {

    public static Zone toEntity(FestivalZoneCreateRequest request) {
        Zone zone = Zone.builder()
                .name(request.name())
                .description(request.description())
                .color(request.color())
                .build();
        for (FestivalSpotCreateRequest spotRequest : request.spots()) {
            zone.addSpot(FestivalSpotCreateRequest.toEntity(spotRequest));
        }
        return zone;
    }
}
