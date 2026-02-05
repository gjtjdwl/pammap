package com.ssafy.festival.festival.dto.weather;

import com.ssafy.festival.festival.dto.FestivalDetailResponse;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

// fe 노출되지 않는 DTO
public record WeatherRecommendationRequest(
        FestivalDetailResponse festival,
        WeatherCurrentResponse current,
        List<WeatherForecastResponse> forecast
) {
}
