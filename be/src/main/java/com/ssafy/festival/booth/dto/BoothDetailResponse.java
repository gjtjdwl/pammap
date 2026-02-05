package com.ssafy.festival.booth.dto;

import com.ssafy.festival.booth.domain.Booth;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;

@Schema(description = "부스 상세 조회 응답")
public record BoothDetailResponse(
                @Schema(description = "부스 ID", example = "1") Long boothId,

                @Schema(description = "부스 이름", example = "불타는 닭강정") String boothName,

                @Schema(description = "부스 설명", example = "국내산 닭다리살만을 사용하여 겉바속촉의 정석을 보여주는 닭강정입니다.") String description,

                @Schema(description = "구역 ID", example = "1") Long zoneId,
                @Schema(description = "구역 이름", example = "먹거리존") String zoneName,

                @Schema(description = "위도", example = "37.123456") BigDecimal latitude,
                @Schema(description = "경도", example = "127.123456") BigDecimal longitude,
                @Schema(description = "부스 이미지 URL") String imageUrl,
                @Schema(description = "운영 시작 시간", example = "11:30") String openTime,

                @Schema(description = "운영 종료 시간", example = "17:30") String closeTime,

                @Schema(description = "대기 팀 수", example = "9") Integer waitingTeams) {
        public static BoothDetailResponse from(Booth booth) {
                String openTime = booth.getBoothTimes().isEmpty() ? "미정"
                                : booth.getBoothTimes().get(0).getStartDate().toLocalTime().toString();
                String closeTime = booth.getBoothTimes().isEmpty() ? "미정"
                                : booth.getBoothTimes().get(0).getEndDate().toLocalTime().toString();

                return new BoothDetailResponse(
                                booth.getId(),
                                booth.getBoothName(),
                                booth.getDescription(),
                                booth.getZone() != null ? booth.getZone().getId() : null,
                                booth.getZone() != null ? booth.getZone().getName() : null,
                                booth.getLatitude(),
                                booth.getLongitude(),
                                booth.getImageUrl(),
                                openTime,
                                closeTime,
                                booth.getWaitingTeams());
        }
}
