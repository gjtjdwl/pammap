package com.ssafy.festival.booth.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@AllArgsConstructor
public class BoothDetailResponseDto {
    private Long boothId;
    private String boothName;
    private String description;
    private String locationCode; // 상세 조회에만 포함
    private String openTime;
    private String closeTime;
    private Integer waitingTeams;
}
