package com.ssafy.festival.festival.controller;

import com.ssafy.festival.festival.dto.*;
import com.ssafy.festival.festival.domain.enums.FacilityCategory;
import com.ssafy.festival.festival.domain.enums.ProvinceType;
import com.ssafy.festival.festival.service.FestivalService;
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
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Tag(name = "축제 API", description = "축제 정보 관련 API입니다.")
@RestController
@RequestMapping("/festivals")
@RequiredArgsConstructor
public class FestivalController {
        private final FestivalService festivalService;

        @GetMapping("")
        @Operation(summary = "자치도로 축제 필터", description = "자치도 값을 query parameter로 전달 시 해당하는 축제 목록 반환 (확장성을 위해 목록을 반환하도록 개발)")
        @ApiResponse(responseCode = "200", description = "성공", content = @Content(array = @ArraySchema(schema = @Schema(implementation = FestivalResponse.class))))
        @Parameter(name = "province", description = "자치도명")
        public ResponseEntity<ApiResult<Object>> getFestivalList(
                        @RequestParam(required = true, name = "province") ProvinceType province) {
                if (province == null)
                        return ResponseEntity.badRequest().body(ApiResult.error("province 파라미터 누락"));
                return ResponseEntity.ok(ApiResult.success(festivalService.getFestivalList(province)));
        }

        @GetMapping("/{festivalId}")
        @Operation(summary = "ID로 축제 정보 조회", description = "축제 ID를 path variable로 전달 시 해당 축제 세부 정보 반환 (이미지 함께 반환)")
        @ApiResponse(responseCode = "200", description = "성공", content = @Content(schema = @Schema(implementation = FestivalDetailResponse.class)))
        @Parameter(name = "festivalId", description = "축제 ID")
        public ResponseEntity<ApiResult<Object>> getFestivalById(
                        @PathVariable(required = true, name = "festivalId") Long festivalId) {
                return ResponseEntity.ok(ApiResult.success(festivalService.getFestivalById(festivalId)));
        }

        @GetMapping("/{festivalId}/images")
        @Operation(summary = "ID로 축제 이미지 목록 조회", description = "축제 ID를 path variable로 전달 시 해당 축제 이미지 목록 반환")
        @ApiResponse(responseCode = "200", description = "성공", content = @Content(array = @ArraySchema(schema = @Schema(implementation = ImageResponse.class))))
        @Parameter(name = "festivalId", description = "축제 ID")
        public ResponseEntity<ApiResult<Object>> getFestivalImagesById(
                        @PathVariable(required = true, name = "festivalId") Long festivalId) {
                return ResponseEntity.ok(ApiResult.success(festivalService.getFestivalImagesById(festivalId)));
        }

        @GetMapping("/{festivalId}/programs")
        @Operation(summary = "ID로 축제 프로그램 목록 조회", description = "축제 ID를 path variable로 전달 시 해당 축제 프로그램 목록 반환")
        @ApiResponse(responseCode = "200", description = "성공", content = @Content(array = @ArraySchema(schema = @Schema(implementation = FestivalProgramResponse.class))))
        @Parameter(name = "festivalId", description = "축제 ID")
        @Parameter(name = "date", description = "날짜")
        public ResponseEntity<ApiResult<Object>> getFestivalProgramById(
                        @PathVariable(required = true, name = "festivalId") Long festivalId,
                        @RequestParam(required = false, name = "date") LocalDate date) {
                return ResponseEntity.ok(ApiResult.success(festivalService.getFestivalProgramById(festivalId, date)));
        }

        @GetMapping("/{festivalId}/map/zones")
        @Operation(summary = "ID로 축제 존 목록 조회", description = "축제 ID를 path variable로 전달 시 해당 축제에 존재하는 존(zone) 목록 반환")
        @ApiResponse(responseCode = "200", description = "성공", content = @Content(array = @ArraySchema(schema = @Schema(implementation = FestivalZoneResponse.class))))
        @Parameter(name = "festivalId", description = "축제 ID")
        public ResponseEntity<ApiResult<Object>> getFestivalZonesById(
                        @PathVariable(required = true, name = "festivalId") Long festivalId) {
                return ResponseEntity.ok(ApiResult.success(festivalService.getFestivalZonesById(festivalId)));
        }

        @GetMapping("/{festivalId}/map/facilities")
        @Operation(summary = "ID로 축제 편의시설 목록 조회", description = "축제 ID를 path variable로 전달 시 해당 축제에 존재하는 편의시설 목록 반환")
        @ApiResponse(responseCode = "200", description = "성공", content = @Content(array = @ArraySchema(schema = @Schema(implementation = FestivalFacilityResponse.class))))
        @Parameter(name = "festivalId", description = "축제 ID")
        @Parameter(name = "category", description = "편의시설 분류")
        public ResponseEntity<ApiResult<Object>> getFestivalFacilitiesById(
                        @PathVariable(required = true, name = "festivalId") Long festivalId,
                        @RequestParam(required = false, name = "category") FacilityCategory category) {
                return ResponseEntity.ok(
                                ApiResult.success(festivalService.getFestivalFacilitiesById(festivalId, category)));
        }

        @GetMapping("/{festivalId}/weather/forecast")
        @Operation(summary = "ID로 축제 시간별 날씨 조회", description = "축제 ID를 path variable로 전달 시 해당 축제의 현재 기준 이후 1시간 단위 예보 제공")
        @Parameter(name = "festivalId", description = "축제 ID")
        @ApiResponse(responseCode = "200", description = "성공", content = @Content(array = @ArraySchema(schema = @Schema(implementation = FestivalFutureWeatherResponse.class))))
        public ResponseEntity<ApiResult<List<FestivalFutureWeatherResponse>>> getFestivalWeatherById(
                @PathVariable(required = true, name = "festivalId") Long festivalId) {
                LocalDateTime date = LocalDateTime.now();
                return ResponseEntity.ok(ApiResult.success(festivalService.getFutureFestivalWeather(festivalId, date)));
        }

        @GetMapping("/{festivalId}/weather/now")
        @Operation(summary = "ID로 축제 현재 날씨 조회", description = "축제 ID를 path variable로 전달 시 해당 축제의 현재 날씨 반환")
        @Parameter(name = "festivalId", description = "축제 ID")
        @ApiResponse(responseCode = "200", description = "성공", content = @Content(schema = @Schema(implementation = FestivalNowWeatherResponse.class)))
        public ResponseEntity<ApiResult<FestivalNowWeatherResponse>> getCurrentFestivalWeatherById(
                        @PathVariable(required = true, name = "festivalId") Long festivalId) {
                LocalDateTime date = LocalDateTime.now();
                return ResponseEntity.ok(ApiResult.success(festivalService.getCurrentFestivalWeather(festivalId, date)));
        }
}
