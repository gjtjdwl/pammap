package com.ssafy.festival.festival.dto;

import com.ssafy.festival.festival.domain.enums.PrecipitationType;
import com.ssafy.festival.festival.domain.enums.SkyStatus;

import java.time.LocalDateTime;

public record FestivalNowWeatherResponse(
        LocalDateTime time,
        double temperature,
        int humidity,
        PrecipitationType precipitationType,
        double windSpeed
) {}

