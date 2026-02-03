package com.ssafy.festival.festival.dto;

import com.ssafy.festival.festival.domain.Festival;
import com.ssafy.festival.festival.domain.enums.ProvinceType;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.time.LocalDate;

public record FestivalResponse(
                @Schema(description = "축제 ID", example = "1") Long id,
                @Schema(description = "축제 이름", example = "무주 반딧불 축제") String name,
                @Schema(description = "주소", example = "전북 무주군 설천면") String address,
                @Schema(description = "자치도", example = "JEOLLABUK_DO") ProvinceType province,
                @Schema(description = "설명", example = "반딧불이 서식지를 탐방하는 축제") String description,
                @Schema(description = "주관 기관", example = "무주군청") String organization,
                @Schema(description = "연락처", example = "063-324-2461") String contact,
                @Schema(description = "홈페이지 주소", example = "http://firefly.or.kr") String homepageLink,
                @Schema(description = "SNS 주소", example = "https://instagram.com/firefly") String snsLink,
                @Schema(description = "가격", example = "15000") Long price,
                @Schema(description = "시작일", example = "2026-09-01") LocalDate startDate,
                @Schema(description = "종료일", example = "2026-09-09") LocalDate endDate,
                @Schema(description = "현재 진행중 여부", example = "true") boolean nowHolding,
                @Schema(description = "경도", example = "127.6608") BigDecimal longitude,
                @Schema(description = "위도", example = "36.0093") BigDecimal latitude,
                @Schema(description = "거리(km)", example = "12.5") Double distance,
                @Schema(description = "이미지 URL", example = "https://example.com/image.jpg") String imageUrl) {

        public static FestivalResponse from(Festival festival) {
                return from(festival, null);
        }

        public static FestivalResponse from(Festival festival, Double distance) {
                LocalDate now = LocalDate.now();
                boolean holding = false;
                if (now.equals(festival.getStartDate()) || now.equals(festival.getEndDate())
                                || (now.isAfter(festival.getStartDate()) && now.isBefore(festival.getEndDate())))
                        holding = true;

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
                                festival.getLatitude(),
                                distance,
                                festival.getImageUrl());
        }
}
