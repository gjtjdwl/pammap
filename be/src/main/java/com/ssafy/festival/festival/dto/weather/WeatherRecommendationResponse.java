package com.ssafy.festival.festival.dto.weather;

import io.swagger.v3.oas.annotations.media.Schema;

public record WeatherRecommendationResponse(
        @Schema(description = "옷차림 추천 문구", example = "가벼운 옷차림을 추천합니다.")
        String clothesRecommendation,
        @Schema(description = "준비물 추천 문구", example = "우산을 챙기세요.")
        String suppliesRecommendation,
        @Schema(description = "옷차림 이미지 URL", example = "https://example.com/clothes.png")
        String clothesImageUrl
) {
}
