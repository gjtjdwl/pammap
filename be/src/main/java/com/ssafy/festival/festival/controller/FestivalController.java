package com.ssafy.festival.festival.controller;

import com.ssafy.festival.ai.dto.AiProgramDto;
import com.ssafy.festival.ai.service.FestivalAIService;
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
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;

@Tag(name = "축제 API", description = "축제 정보 관련 API입니다.")
@RestController
@RequestMapping("/festivals")
@RequiredArgsConstructor
public class FestivalController {
        private final FestivalService festivalService;
        private final FestivalAIService festivalAIService;

        @PostMapping(value = "/{festivalId}/programs/extract", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
        @Operation(summary = "이미지에서 프로그램 추출", description = "이미지 파일을 받아 AI로 프로그램 정보를 추출합니다. (저장되지 않음)")
        public ResponseEntity<ApiResult<Object>> extractPrograms(
                        @PathVariable(name = "festivalId") Long festivalId,
                        @RequestParam(name = "file") MultipartFile file) {
                return ResponseEntity.ok(ApiResult.success(festivalAIService.extractSchedule(festivalId, file)));
        }

        @PostMapping("/{festivalId}/programs")
        @Operation(summary = "프로그램 목록 저장", description = "검토된 프로그램 목록을 DB에 저장합니다.")
        public ResponseEntity<ApiResult<Object>> savePrograms(
                        @PathVariable(name = "festivalId") Long festivalId,
                        @RequestBody List<AiProgramDto> programs) {
                // We need to map DTO back to Entity and save.
                // Creating a new method in FestivalService for this.
                festivalService.savePrograms(festivalId, programs);
                return ResponseEntity.ok(ApiResult.success("Programs saved successfully"));
        }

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

        @GetMapping("/top")
        @Operation(summary = "인기 축제 Top N 조회", description = "현재 진행 중이면서 방문객 수(실시간/전년도)가 많은 축제 N개를 반환 (Default: 5)")
        @ApiResponse(responseCode = "200", description = "성공", content = @Content(array = @ArraySchema(schema = @Schema(implementation = FestivalResponse.class))))
        public ResponseEntity<ApiResult<Object>> getTopFestivals(
                        @RequestParam(required = false, defaultValue = "5") int limit) {
                return ResponseEntity.ok(ApiResult.success(festivalService.getTopFestivals(limit)));
        }

        @GetMapping("/search")
        @Operation(summary = "축제 상세 검색", description = "검색어, 지역, 월 조건을 조합하여 축제 검색")
        @ApiResponse(responseCode = "200", description = "성공", content = @Content(array = @ArraySchema(schema = @Schema(implementation = FestivalResponse.class))))
        @Parameter(name = "keyword", description = "검색어 (축제명)")
        @Parameter(name = "province", description = "지역 (ProvinceType)")
        @Parameter(name = "month", description = "월 (1~12)")
        public ResponseEntity<ApiResult<Object>> searchFestivals(
                        @RequestParam(required = false, name = "keyword") String keyword,
                        @RequestParam(required = false, name = "province") ProvinceType province,
                        @RequestParam(required = false, name = "month") Integer month) {
                return ResponseEntity.ok(ApiResult.success(festivalService.searchFestivals(keyword, province, month)));
        }

        @GetMapping("/{festivalId}")
        @Operation(summary = "ID로 축제 정보 조회", description = "축제 ID를 path variable로 전달 시 해당 축제 세부 정보 반환 (이미지 함께 반환)")
        @ApiResponse(responseCode = "200", description = "성공", content = @Content(schema = @Schema(implementation = FestivalDetailResponse.class)))
        @Parameter(name = "festivalId", description = "축제 ID")
        public ResponseEntity<ApiResult<Object>> getFestivalById(
                        @PathVariable(required = true, name = "festivalId") Long festivalId) {
                return ResponseEntity.ok(ApiResult.success(festivalService.getFestivalById(festivalId)));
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

        @PostMapping("/{festivalId}/map/zones")
        @Operation(summary = "ID로 축제 존 목록 등록", description = "축제 ID를 path variable로 전달 시 해당 축제에 존재하는 존(zone) 목록 등록")
        @ApiResponse(responseCode = "201", description = "성공", content = @Content())
        @Parameter(name = "festivalId", description = "축제 ID")
        public ResponseEntity<ApiResult<Object>> createFestivalZonesById(
                        @PathVariable(required = true, name = "festivalId") Long festivalId,
                        @RequestBody List<FestivalZoneCreateRequest> request) {
                festivalService.createFestivalZonesById(festivalId, request);
                return ResponseEntity.created(ServletUriComponentsBuilder
                                .fromCurrentRequest()
                                .build()
                                .toUri()).body(ApiResult.success(null));
        }

        @PutMapping("/{festivalId}/map/zones/{zoneId}")
        @Operation(summary = "ID로 축제 존 정보 수정", description = "축제 ID와 존 ID를 path variable로 전달 시 해당 축제 존(zone) 정보 수정")
        @ApiResponse(responseCode = "201", description = "성공", content = @Content())
        @Parameter(name = "festivalId", description = "축제 ID")
        @Parameter(name = "zoneId", description = "존 ID")
        public ResponseEntity<ApiResult<Object>> modifyFestivalZoneSpotByZoneId(
                        @PathVariable(required = true, name = "festivalId") Long festivalId,
                        @PathVariable(required = true, name = "zoneId") Long zoneId,
                        @RequestBody List<FestivalZoneModifyRequest> request) {
                festivalService.modifyFestivalZoneSpotsByZoneId(festivalId, zoneId, request);
                return ResponseEntity.created(ServletUriComponentsBuilder
                                .fromCurrentRequest()
                                .build()
                                .toUri()).body(ApiResult.success(null));
        }

        @DeleteMapping("/{festivalId}/map/zones")
        @Operation(summary = "ID로 축제 존 삭제", description = "축제 ID를 path variable로 전달 시 해당 축제 존(zone) 삭제")
        @ApiResponse(responseCode = "200", description = "성공", content = @Content())
        @Parameter(name = "festivalId", description = "축제 ID")
        public ResponseEntity<ApiResult<Object>> deleteFestivalZonesById(
                        @PathVariable(required = true, name = "festivalId") Long festivalId,
                        @RequestBody List<FestivalZoneDeleteRequest> request) {
                festivalService.deleteFestivalZones(festivalId, request);
                return ResponseEntity.ok(ApiResult.success(null));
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

        @PostMapping("/{festivalId}/map/facilities")
        @Operation(summary = "ID로 축제 편의시설 등록", description = "축제 ID를 path variable로 전달 시 해당 축제에 존재하는 편의시설 등록")
        @ApiResponse(responseCode = "201", description = "성공", content = @Content())
        @Parameter(name = "festivalId", description = "축제 ID")
        public ResponseEntity<ApiResult<Object>> createFestivalFacilitiesById(
                        @PathVariable(required = true, name = "festivalId") Long festivalId,
                        @RequestBody List<FestivalFacilityCreateRequest> request) {
                festivalService.createFestivalFacilities(festivalId, request);
                return ResponseEntity.created(ServletUriComponentsBuilder
                                .fromCurrentRequest()
                                .build()
                                .toUri()).body(ApiResult.success(null));
        }

        @PutMapping("/{festivalId}/map/facilities/{facilityId}")
        @Operation(summary = "ID로 축제 편의시설 정보 수정", description = "축제 ID와 편의시설 ID를 path variable로 전달 시 해당 축제 편의시설 정보 수정")
        @ApiResponse(responseCode = "201", description = "성공", content = @Content())
        @Parameter(name = "festivalId", description = "축제 ID")
        @Parameter(name = "facilityId", description = "편의시설 ID")
        public ResponseEntity<ApiResult<Object>> modifyFestivalFacilityByFacilityId(
                        @PathVariable(required = true, name = "festivalId") Long festivalId,
                        @PathVariable(required = true, name = "facilityId") Long facilityId,
                        @RequestBody FestivalFacilityModifyRequest request) {
                festivalService.modifyFestivalFacility(festivalId, facilityId, request);
                return ResponseEntity.created(ServletUriComponentsBuilder
                                .fromCurrentRequest()
                                .build()
                                .toUri()).body(ApiResult.success(null));
        }

        @DeleteMapping("/{festivalId}/map/facilities")
        @Operation(summary = "ID로 축제 편의시설 삭제", description = "축제 ID를 path variable로 전달 시 해당 축제에 존재하는 편의시설 삭제")
        @ApiResponse(responseCode = "200", description = "성공", content = @Content())
        @Parameter(name = "festivalId", description = "축제 ID")
        public ResponseEntity<ApiResult<Object>> deleteFestivalFacilitiesById(
                        @PathVariable(required = true, name = "festivalId") Long festivalId,
                        @RequestBody List<FestivalFacilityDeleteRequest> request) {
                festivalService.deleteFestivalFacilities(festivalId, request);
                return ResponseEntity.ok(ApiResult.success(null));
        }

        @GetMapping("/map/nearby")
        @Operation(summary = "내 주변 축제 조회", description = "사용자의 위경도를 기준으로 가까운 순서대로 축제 목록 반환 (Default N: 5)")
        @ApiResponse(responseCode = "200", description = "성공", content = @Content(array = @ArraySchema(schema = @Schema(implementation = FestivalResponse.class))))
        public ResponseEntity<ApiResult<Object>> getNearbyFestivals(
                        @RequestParam(required = true, name = "latitude") Double latitude,
                        @RequestParam(required = true, name = "longitude") Double longitude,
                        @RequestParam(required = false, defaultValue = "5") int limit,
                        @RequestParam(required = false, defaultValue = "false") boolean onlyOngoing) {
                return ResponseEntity.ok(
                                ApiResult.success(festivalService.getTopNearbyFestivals(latitude, longitude, limit,
                                                onlyOngoing)));
        }

        @GetMapping("/{festivalId}/weather/forecast")
        @Operation(summary = "ID로 축제 시간별 날씨 조회", description = "축제 ID를 path variable로 전달 시 해당 축제의 현재 기준 이후 1시간 단위 예보 제공")
        @Parameter(name = "festivalId", description = "축제 ID")
        @ApiResponse(responseCode = "200", description = "성공", content = @Content(array = @ArraySchema(schema = @Schema(implementation = FestivalFutureWeatherResponse.class))))
        public ResponseEntity<ApiResult<List<FestivalFutureWeatherResponse>>> getFestivalWeatherById(
                        @PathVariable(required = true, name = "festivalId") Long festivalId) {
                LocalDateTime date = LocalDateTime.now(ZoneId.of("Asia/Seoul"));
                return ResponseEntity.ok(ApiResult.success(festivalService.getFutureFestivalWeather(festivalId, date)));
        }

        @GetMapping("/{festivalId}/weather/now")
        @Operation(summary = "ID로 축제 현재 날씨 조회", description = "축제 ID를 path variable로 전달 시 해당 축제의 현재 날씨 반환")
        @Parameter(name = "festivalId", description = "축제 ID")
        @ApiResponse(responseCode = "200", description = "성공", content = @Content(schema = @Schema(implementation = FestivalNowWeatherResponse.class)))
        public ResponseEntity<ApiResult<FestivalNowWeatherResponse>> getCurrentFestivalWeatherById(
                        @PathVariable(required = true, name = "festivalId") Long festivalId) {
                LocalDateTime date = LocalDateTime.now(ZoneId.of("Asia/Seoul"));
                return ResponseEntity
                                .ok(ApiResult.success(festivalService.getCurrentFestivalWeather(festivalId, date)));
        }
}
