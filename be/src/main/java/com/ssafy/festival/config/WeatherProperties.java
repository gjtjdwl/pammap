package com.ssafy.festival.config;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Getter
@Validated
@AllArgsConstructor
@ConfigurationProperties(prefix = "app.weather")
public class WeatherProperties {

    @NotBlank
    private String apiKey;

    @NotBlank
    private String baseUrl;
}
