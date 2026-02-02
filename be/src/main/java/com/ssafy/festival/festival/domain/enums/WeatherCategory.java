package com.ssafy.festival.festival.domain.enums;

import com.fasterxml.jackson.annotation.JsonCreator;

import com.fasterxml.jackson.annotation.JsonCreator;

public enum WeatherCategory {

    // ===== 단기예보 =====
    POP, // 강수확률
    PTY, // 강수형태
    PCP, // 1시간 강수량 (범주)
    REH, // 습도
    SNO, // 1시간 신적설
    SKY, // 하늘상태
    TMP, // 1시간 기온
    WSD, // 풍속

    // ===== 초단기실황 / 초단기예보 =====
    T1H, // 기온
    RN1; // 1시간 강수량

    @JsonCreator
    public static WeatherCategory from(String value) {
        try {
            return WeatherCategory.valueOf(value);
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException(
                    "Unsupported weather category from KMA: " + value
            );
        }
    }
}

