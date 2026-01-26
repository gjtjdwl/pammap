package com.ssafy.festival.festival.dto;

import com.ssafy.festival.festival.model.Image;
import com.ssafy.festival.festival.model.enums.ImageType;

public record ImageResponse(
        String imageUrl,
        ImageType type) {

    public static ImageResponse fromEntity(Image image) {
        return new ImageResponse(image.getImageUrl(), image.getType());
    }
}
