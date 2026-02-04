package com.ssafy.festival.festival.dto.weather;

import com.ssafy.festival.festival.domain.enums.PrecipitationType;
import com.ssafy.festival.festival.domain.enums.SkyStatus;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;

public record WeatherForecastResponse(
        @Schema(description = "예보 시간", example = "2024-06-15T14:00:00")
        LocalDateTime time,
        @Schema(description = "기온(°C)", example = "25.5")
        double temperature,
        @Schema(description = "습도(%)", example = "60")
        int humidity,
        @Schema(description = "하늘 상태", example = "CLEAR")
        SkyStatus skyStatus,
        @Schema(description = "강수 확률(%)", example = "20.0")
        double precipitationProbability,
        @Schema(description = "강수량(mm)", example = "5.0")
        String precipitationAmount,
        @Schema(description = "신적설(cm)", example = "0.0")
        String freshSnowAmount,
        @Schema(description = "강수 형태", example = "RAIN")
        PrecipitationType precipitationType,
        @Schema(description = "풍속(m/s)", example = "3.5")
        double windSpeed
) {}
