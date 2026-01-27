package com.ssafy.festival.booth.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@AllArgsConstructor
public class BoothItemResponseDto {
    private Long itemId;
    private String itemName;
    private String itemDescription;
    private Integer price;
    private String imageUrl;
    private String status; // "AVAILABLE" 또는 "SOLD_OUT"
}
