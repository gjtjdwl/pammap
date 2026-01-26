package com.ssafy.festival.festival.dto;

import com.ssafy.festival.festival.model.Festival;
import com.ssafy.festival.festival.model.enums.ProvinceType;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record FestivalDetailResponse(
        Long id,
        String name,
        String address,
        ProvinceType province,
        String description,
        String organization,
        String contact,
        String homepageLink,
        String snsLink,
        Long price,
        LocalDate startDate,
        LocalDate endDate,
        boolean nowHolding,
        BigDecimal longitude,
        BigDecimal latitude,
        List<ImageResponse> imageList) {

    public static FestivalDetailResponse fromEntity(Festival festival) {
        LocalDate now = LocalDate.now();
        boolean holding = false;
        if (now.equals(festival.getStartDate()) || now.equals(festival.getEndDate())
                || (now.isAfter(festival.getStartDate()) && now.isBefore(festival.getEndDate()))) holding = true;

        return new FestivalDetailResponse(
                festival.getId(),
                festival.getName(),
                festival.getAddress(),
                festival.getProvince(),
                festival.getDescription(),
                festival.getOrganization(),
                festival.getContact(),
                festival.getHomepageLink(),
                festival.getSnsLink(),
                festival.getPrice(),
                festival.getStartDate(),
                festival.getEndDate(),
                holding,
                festival.getLongitude(),
                festival.getLatitude(),
                festival.getImages().stream().map(ImageResponse::fromEntity).toList()
        );
    }
}
