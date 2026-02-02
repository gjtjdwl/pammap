package com.ssafy.festival.festival.dto;

import com.ssafy.festival.festival.domain.enums.WeatherCategory;

import java.util.List;

public record KmaWeatherResponse(
        Response response
) {
    public record Response(
            Body body
    ) {}

    public record Body(
            List<Item> items
    ) {}

    public record Item(
            WeatherCategory category, // ← enum
            String fcstDate,
            String fcstTime,
            String obsrValue,
            String fcstValue
    ) {}
}
