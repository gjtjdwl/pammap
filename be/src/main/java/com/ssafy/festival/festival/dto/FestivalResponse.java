package com.ssafy.festival.festival.dto;

import com.ssafy.festival.festival.model.Festival;
import com.ssafy.festival.festival.model.enums.ProvinceType;

import java.math.BigDecimal;
import java.time.LocalDate;


public record FestivalResponse(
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
        BigDecimal latitude) {

    public static FestivalResponse fromEntity(Festival festival) {
        LocalDate now = LocalDate.now();
        boolean holding = false;
        if (now.equals(festival.getStartDate()) || now.equals(festival.getEndDate())
                || (now.isAfter(festival.getStartDate()) && now.isBefore(festival.getEndDate()))) holding = true;

        return new FestivalResponse(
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
                festival.getLatitude()
        );
    }
}
