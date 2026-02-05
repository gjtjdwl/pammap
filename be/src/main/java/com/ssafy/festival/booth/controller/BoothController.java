package com.ssafy.festival.booth.controller;

import com.ssafy.festival.booth.domain.BoothCategory;
import com.ssafy.festival.booth.dto.BoothDetailResponse;
import com.ssafy.festival.booth.dto.BoothItemResponse;
import com.ssafy.festival.booth.dto.BoothResponse;
import com.ssafy.festival.booth.service.BoothService;
import com.ssafy.festival.global.common.ApiResult;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Booth", description = "부스 관리 API")
@RestController
@RequestMapping("/festivals")
@RequiredArgsConstructor
public class BoothController {

        private final BoothService boothService;

        @Operation(summary = "부스 목록 조회", description = "축제 ID와 카테고리로 부스 목록을 조회합니다")
        @ApiResponses(value = {
                        @ApiResponse(responseCode = "200", description = "부스 목록 조회 성공"),
                        @ApiResponse(responseCode = "400", description = "잘못된 카테고리 요청")
        })
        @GetMapping("/{festivalId}/booths")
        public ResponseEntity<ApiResult<List<BoothResponse>>> getBooths(
                        @Parameter(description = "축제 ID", example = "1") @PathVariable Long festivalId,
                        @Parameter(description = "부스 카테고리 (FOOD, EXPERIENCE, MARKET, ETC)", example = "FOOD") @RequestParam(required = false) BoothCategory category,
                        @Parameter(description = "구역 ID", example = "1") @RequestParam(required = false) Long zoneId) {

                List<BoothResponse> data = boothService.getBooths(festivalId, category, zoneId);
                return ResponseEntity.ok()
                                .body(ApiResult.success("부스 목록 조회 성공", data));
        }

        @Operation(summary = "부스 상세 조회", description = "부스 ID로 부스 상세 정보를 조회합니다")
        @ApiResponses(value = {
                        @ApiResponse(responseCode = "200", description = "부스 상세 조회 성공"),
                        @ApiResponse(responseCode = "404", description = "부스를 찾을 수 없음")
        })
        @GetMapping("/{festivalId}/booths/{boothId}")
        public ResponseEntity<ApiResult<BoothDetailResponse>> getBoothDetail(
                        @Parameter(description = "축제 ID", example = "1") @PathVariable Long festivalId,
                        @Parameter(description = "부스 ID", example = "1") @PathVariable Long boothId) {

                BoothDetailResponse data = boothService.getBoothDetail(festivalId, boothId);
                return ResponseEntity.ok()
                                .body(ApiResult.success("부스 정보 상세 조회 성공", data));
        }

        @Operation(summary = "부스 제품 목록 조회", description = "부스의 제품 목록을 조회합니다")
        @ApiResponses(value = {
                        @ApiResponse(responseCode = "200", description = "부스 제품 목록 조회 성공"),
                        @ApiResponse(responseCode = "404", description = "부스를 찾을 수 없음")
        })
        @GetMapping("/{festivalId}/booths/{boothId}/items")
        public ResponseEntity<ApiResult<List<BoothItemResponse>>> getBoothItems(
                        @Parameter(description = "축제 ID", example = "1") @PathVariable Long festivalId,
                        @Parameter(description = "부스 ID", example = "1") @PathVariable Long boothId) {

                List<BoothItemResponse> data = boothService.getBoothItems(festivalId, boothId);
                return ResponseEntity.ok()
                                .body(ApiResult.success("부스 제품 목록 조회 성공", data));
        }
}
