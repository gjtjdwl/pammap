package com.ssafy.festival.festival.dto.weather;

public record WeatherRecommendationResponse(
        String clothesRecommendation,
        String suppliesRecommendation,
        String clothesImageUrl
) {
}
