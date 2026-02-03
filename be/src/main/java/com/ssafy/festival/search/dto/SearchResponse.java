package com.ssafy.festival.search.dto;

import com.ssafy.festival.booth.domain.Booth;
import com.ssafy.festival.festival.domain.Facility;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;

@Schema(description = "검색 응답 (부스 + 편의시설)")
public record SearchResponse(
        @Schema(description = "데이터 타입", example = "BOOTH 또는 FACILITY") String type,

        @Schema(description = "ID", example = "1") Long id,

        @Schema(description = "이름", example = "매콤 떡볶이") String name,

        @Schema(description = "설명", example = "맛있는 분식") String description,

        @Schema(description = "위도", example = "37.1234") BigDecimal latitude,

        @Schema(description = "경도", example = "127.1234") BigDecimal longitude,

        @Schema(description = "카테고리명", example = "음식") String category) {
    // Booth -> SearchResponse 변환
    public static SearchResponse from(Booth booth) {
        return new SearchResponse(
                "BOOTH",
                booth.getId(),
                booth.getBoothName(),
                booth.getDescription(),
                booth.getLatitude(),
                booth.getLongitude(),
                booth.getBoothCategory().getDescription());
    }

    // Facility -> SearchResponse 변환
    public static SearchResponse from(Facility facility) {
        return new SearchResponse(
                "FACILITY",
                facility.getId(),
                facility.getName(),
                facility.getDescription(),
                facility.getLatitude(),
                facility.getLongitude(),
                facility.getCategory().name());
    }
}