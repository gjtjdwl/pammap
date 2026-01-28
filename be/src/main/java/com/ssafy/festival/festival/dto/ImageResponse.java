package com.ssafy.festival.festival.dto;

import com.ssafy.festival.festival.domain.Image;
import com.ssafy.festival.festival.domain.enums.ImageType;
import io.swagger.v3.oas.annotations.media.Schema;

public record ImageResponse(
        @Schema(description = "이미지 URL", example = "https://example.com/image.jpg") String imageUrl,
        @Schema(description = "이미지 타입", example = "MAIN") ImageType type) {

    public static ImageResponse fromEntity(Image image) {
        return new ImageResponse(image.getImageUrl(), image.getType());
    }
}
