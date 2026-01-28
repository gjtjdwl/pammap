package com.ssafy.festival.booth.controller;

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

@Tag(name = "Booth", description = "Booth API")
@RestController
@RequestMapping("/api/festivals")
@RequiredArgsConstructor
public class BoothController {

    private final BoothService boothService;

    @Operation(summary = "Get booth list", description = "Get booth list by festival ID and optional category")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Success"),
            @ApiResponse(responseCode = "400", description = "Invalid category")
    })
    @GetMapping("/{festivalId}/booths")
    public ResponseEntity<ApiResult<List<BoothResponse>>> getBooths(
            @Parameter(description = "Festival ID", example = "1") @PathVariable Long festivalId,
            @Parameter(description = "Booth category (FOOD, EXPERIENCE, MARKET, ETC)", example = "FOOD") @RequestParam(required = false) String category) {

        List<BoothResponse> data = boothService.getBooths(festivalId, category);
        return ResponseEntity.ok()
                .body(ApiResult.success("Booth list retrieved successfully", data));
    }

    @Operation(summary = "Get booth detail", description = "Get booth detail by booth ID")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Success"),
            @ApiResponse(responseCode = "404", description = "Booth not found")
    })
    @GetMapping("/{festivalId}/booths/{boothId}")
    public ResponseEntity<ApiResult<BoothDetailResponse>> getBoothDetail(
            @Parameter(description = "Festival ID", example = "1") @PathVariable Long festivalId,
            @Parameter(description = "Booth ID", example = "1") @PathVariable Long boothId) {

        BoothDetailResponse data = boothService.getBoothDetail(festivalId, boothId);
        return ResponseEntity.ok()
                .body(ApiResult.success("Booth detail retrieved successfully", data));
    }

    @Operation(summary = "Get booth items", description = "Get item list of a booth")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Success"),
            @ApiResponse(responseCode = "404", description = "Booth not found")
    })
    @GetMapping("/{festivalId}/booths/{boothId}/items")
    public ResponseEntity<ApiResult<List<BoothItemResponse>>> getBoothItems(
            @Parameter(description = "Festival ID", example = "1") @PathVariable Long festivalId,
            @Parameter(description = "Booth ID", example = "1") @PathVariable Long boothId) {

        List<BoothItemResponse> data = boothService.getBoothItems(festivalId, boothId);
        return ResponseEntity.ok()
                .body(ApiResult.success("Booth items retrieved successfully", data));
    }
}
