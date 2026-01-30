package com.ssafy.festival.festival.dto;

import com.ssafy.festival.festival.domain.enums.PrecipitationType;
import com.ssafy.festival.festival.domain.enums.SkyStatus;

import java.time.LocalDateTime;

public record FestivalWeatherResponse(
        LocalDateTime time,
        double temperature,
        int humidity,
        int precipitationProbability,
        PrecipitationType precipitationType,
        SkyStatus skyStatus,
        double windSpeed
) {
}