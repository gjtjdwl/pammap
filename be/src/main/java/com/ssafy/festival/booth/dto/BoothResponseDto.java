package com.ssafy.festival.booth.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@AllArgsConstructor
public class BoothResponseDto {
    private Long boothId;
    private String boothName;
    private String description;
    private String openTime;  // "11:30" 형식으로 변환 예정
    private String closeTime; // "17:30" 형식으로 변환 예정
    private Integer waitingTeams;
}