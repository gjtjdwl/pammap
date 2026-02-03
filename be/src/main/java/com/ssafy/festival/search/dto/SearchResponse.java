package com.ssafy.festival.search.dto;

import com.ssafy.festival.booth.domain.Booth;
import com.ssafy.festival.festival.domain.Facility;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
@Schema(description = "통합 검색 응답 (부스 + 편의시설)")
public class SearchResponse {

    @Schema(description = "데이터 타입", example = "BOOTH 또는 FACILITY")
    private String type; // 부스, 편의시설 구분용

    @Schema(description = "ID", example = "1")
    private Long id;

    @Schema(description = "이름", example = "매콤 떡볶이")
    private String name;

    @Schema(description = "설명", example = "맛있는 분식")
    private String description;

    @Schema(description = "위도", example = "37.1234")
    private BigDecimal latitude;

    @Schema(description = "경도", example = "127.1234")
    private BigDecimal longitude;

    @Schema(description = "카테고리명", example = "음식")
    private String category;

    // Booth -> SearchResponse 변환
    public static SearchResponse from(Booth booth) {
        return SearchResponse.builder()
                .type("BOOTH")
                .id(booth.getId())
                .name(booth.getBoothName())
                .description(booth.getDescription())
                .latitude(booth.getLatitude())
                .longitude(booth.getLongitude())
                .category(booth.getBoothCategory().getDescription()) // "음식", "체험" 등
                .build();
    }

    // Facility -> SearchResponse 변환
    public static SearchResponse from(Facility facility) {
        return SearchResponse.builder()
                .type("FACILITY")
                .id(facility.getId())
                .name(facility.getName())
                .description(facility.getDescription())
                .latitude(facility.getLatitude())
                .longitude(facility.getLongitude())
                .category(facility.getCategory().name()) // "TOILET", "PARKING" 등
                .build();
    }
}