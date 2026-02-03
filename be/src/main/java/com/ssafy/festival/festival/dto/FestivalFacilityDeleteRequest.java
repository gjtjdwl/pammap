package com.ssafy.festival.festival.dto;

import io.swagger.v3.oas.annotations.media.Schema;

public record FestivalFacilityDeleteRequest(
        @Schema(description = "편의시설 ID", example = "1")
        Long facilityId
) {
}
