package com.ssafy.festival.booth.controller;

import com.ssafy.festival.booth.dto.BoothDetailResponseDto;
import com.ssafy.festival.booth.dto.BoothItemResponseDto;
import com.ssafy.festival.booth.dto.BoothResponseDto;
import com.ssafy.festival.booth.dto.CommonResponse;
import com.ssafy.festival.booth.service.BoothService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/festivals")
@RequiredArgsConstructor
@Tag(name = "Booth", description = "부스 관련 API")
public class BoothController {
    private final BoothService boothService;

    @Operation(summary = "부스 목록 조회", description = "특정 축제의 부스 목록을 카테고리별로 조회합니다.")
    @GetMapping("/{festivalId}/booths")
    public ResponseEntity<CommonResponse<List<BoothResponseDto>>> getBooths(
            @PathVariable Long festivalId,
            @RequestParam(required = false) String category) {

        List<BoothResponseDto> data = boothService.getBooths(festivalId, category);
        return ResponseEntity.ok(CommonResponse.success("부스 목록 조회 성공", data));
    }
    @Operation(summary = "부스 상세 조회", description = "특정 부스의 상세 정보를 조회합니다.")
    @GetMapping("/{festivalId}/booths/{boothId}")
    public ResponseEntity<CommonResponse<BoothDetailResponseDto>> getBoothDetail(
            @PathVariable Long festivalId,
            @PathVariable Long boothId) {

        BoothDetailResponseDto data = boothService.getBoothDetail(festivalId, boothId);
        return ResponseEntity.ok(CommonResponse.success("부스 상세 정보 조회 성공", data));
    }

    @Operation(summary = "부스 아이템 목록 조회", description = "특정 부스의 판매 아이템 목록을 조회합니다.")
    @GetMapping("/{festivalId}/booths/{boothId}/items")
    public ResponseEntity<CommonResponse<List<BoothItemResponseDto>>> getBoothItems(
            @PathVariable Long festivalId,
            @PathVariable Long boothId) {

        List<BoothItemResponseDto> data = boothService.getBoothItems(festivalId, boothId);
        return ResponseEntity.ok(CommonResponse.success("부스 아이템 목록 조회 성공", data));
    }
}