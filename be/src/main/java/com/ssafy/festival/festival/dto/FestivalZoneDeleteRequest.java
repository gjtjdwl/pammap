package com.ssafy.festival.festival.dto;

import io.swagger.v3.oas.annotations.media.Schema;

public record FestivalZoneDeleteRequest(
        @Schema(description = "구역 ID", example = "1")
        Long zoneId
) {
}
