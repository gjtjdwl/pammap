package com.ssafy.festival.festival.dto;

import com.ssafy.festival.festival.domain.enums.PrecipitationType;
import com.ssafy.festival.festival.domain.enums.SkyStatus;

import java.time.LocalDateTime;

public record FestivalFutureWeatherResponse(
        LocalDateTime time,
        double temperature,
        int humidity,
        SkyStatus skyStatus,
        double precipitationProbability,
        double precipitationAmount,
        double freshSnowAmount,
        PrecipitationType precipitationType,
        double windSpeed
) {}
