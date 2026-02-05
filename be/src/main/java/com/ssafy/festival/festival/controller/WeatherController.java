package com.ssafy.festival.festival.controller;

import com.ssafy.festival.festival.dto.weather.WeatherForecastResponse;
import com.ssafy.festival.festival.dto.weather.WeatherCurrentResponse;
import com.ssafy.festival.festival.dto.weather.WeatherRecommendationResponse;
import com.ssafy.festival.festival.service.WeatherService;
import com.ssafy.festival.global.common.ApiResult;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;

@Tag(name = "축제 날씨 API", description = "축제 날씨 관련 API입니다.")
@RestController
@RequestMapping("/festivals/{festivalId}/weather")
@RequiredArgsConstructor
public class WeatherController {
    private final WeatherService weatherService;

    @GetMapping("/forecast")
    @Operation(summary = "ID로 축제 시간별 날씨 조회", description = "축제 ID를 path variable로 전달 시 해당 축제의 현재 기준 이후 1시간 단위 예보 제공")
    @Parameter(name = "festivalId", description = "축제 ID")
    @ApiResponse(responseCode = "200", description = "성공", content = @Content(array = @ArraySchema(schema = @Schema(implementation = WeatherForecastResponse.class))))
    public ResponseEntity<ApiResult<List<WeatherForecastResponse>>> getFestivalWeatherById(
            @PathVariable(required = true, name = "festivalId") Long festivalId) {
        LocalDateTime date = LocalDateTime.now(ZoneId.of("Asia/Seoul"));
        return ResponseEntity.ok(ApiResult.success(weatherService.getFutureFestivalWeather(festivalId, date)));
    }

    @GetMapping("/now")
    @Operation(summary = "ID로 축제 현재 날씨 조회", description = "축제 ID를 path variable로 전달 시 해당 축제의 현재 날씨 반환")
    @Parameter(name = "festivalId", description = "축제 ID")
    @ApiResponse(responseCode = "200", description = "성공", content = @Content(schema = @Schema(implementation = WeatherCurrentResponse.class)))
    public ResponseEntity<ApiResult<WeatherCurrentResponse>> getCurrentFestivalWeatherById(
            @PathVariable(required = true, name = "festivalId") Long festivalId) {
        LocalDateTime date = LocalDateTime.now(ZoneId.of("Asia/Seoul"));
        return ResponseEntity
                .ok(ApiResult.success(weatherService.getCurrentFestivalWeather(festivalId, date)));
    }

    @GetMapping("/recommendation")
    @Operation(summary = "ID로 축제 날씨 기반 추천 옷차림 및 준비물 조회", description = "축제 ID를 path variable로 전달 시 해당 축제의 현재 날씨를 기반으로 추천 옷차림과 준비물 반환")
    @Parameter(name = "festivalId", description = "축제 ID")
    @ApiResponse(responseCode = "200", description = "성공", content = @Content(schema = @Schema(implementation = WeatherCurrentResponse.class)))
    public ResponseEntity<ApiResult<WeatherRecommendationResponse>> getFestivalWeatherRecommendationById(
            @PathVariable(required = true, name = "festivalId") Long festivalId) {
        LocalDateTime date = LocalDateTime.now(ZoneId.of("Asia/Seoul"));
        return ResponseEntity
                .ok(ApiResult.success(weatherService.getFestivalWeatherRecommendation(festivalId, date)));
    }

}
