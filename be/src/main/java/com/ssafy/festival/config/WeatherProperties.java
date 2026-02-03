package com.ssafy.festival.config;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Getter
@RequiredArgsConstructor
@ConfigurationProperties(prefix = "app.weather")
public class WeatherProperties {

    private final String apiKey;
    private final String baseUrl;
}
