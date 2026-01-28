package com.ssafy.festival.booth.dto;

import com.ssafy.festival.booth.domain.BoothItem;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "부스 아이템 조회 응답")
public record BoothItemResponse(
        @Schema(description = "아이템 ID", example = "1") Long itemId,

        @Schema(description = "아이템 이름", example = "간장 닭강정") String itemName,

        @Schema(description = "아이템 설명", example = "짭짤달콤한 간장 양념 닭강정") String itemDescription,

        @Schema(description = "가격", example = "6000") Integer price,

        @Schema(description = "이미지 URL", example = "https://...") String imageUrl,

        @Schema(description = "판매 상태", example = "AVAILABLE") String status) {
    public static BoothItemResponse from(BoothItem item) {
        return new BoothItemResponse(
                item.getId(),
                item.getItemName(),
                item.getItemDescription(),
                item.getPrice(),
                item.getImageUrl(),
                item.getStatus().name());
    }
}
