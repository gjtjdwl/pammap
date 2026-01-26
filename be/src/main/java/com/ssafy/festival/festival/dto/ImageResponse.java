package com.ssafy.festival.festival.dto;

import com.ssafy.festival.festival.model.Image;
import com.ssafy.festival.festival.model.ImageType;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class ImageResponse {
    private String imageUrl;
    private ImageType type;

    public static ImageResponse fromEntity(Image image) {
        return new ImageResponse(image.getImageUrl(), image.getType());
    }
}
