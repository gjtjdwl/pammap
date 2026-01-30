package com.ssafy.festival.festival.dto;

import java.util.List;

// 기상청에서 주는 API 응답 구조
public record WeatherApiResponse(
        Response response
) {
    public record Response(
            Body body
    ) {
    }

    public record Body(
            Items items
    ) {
    }

    public record Items(
            List<Item> item
    ) {
    }

    public record Item(
            String category,
            String fcstDate,
            String fcstTime,
            String fcstValue
    ) {
    }
}

