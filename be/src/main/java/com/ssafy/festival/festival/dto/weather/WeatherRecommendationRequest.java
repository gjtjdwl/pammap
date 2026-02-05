package com.ssafy.festival.festival.dto.weather;

import com.ssafy.festival.festival.dto.FestivalDetailResponse;

import java.util.List;

public record WeatherRecommendationRequest(
        FestivalDetailResponse festival,
        WeatherCurrentResponse current,
        List<WeatherForecastResponse> forecast
) {
}
