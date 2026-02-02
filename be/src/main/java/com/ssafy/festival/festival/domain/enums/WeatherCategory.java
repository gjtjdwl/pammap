package com.ssafy.festival.festival.domain.enums;

public enum WeatherCategory {

    TMP, // 기온 (℃)
    REH, // 습도 (%)
    SKY, // 하늘상태
    PTY, // 강수형태
    WSD; // 풍속 (m/s)

    public static WeatherCategory from(String value) {
        return WeatherCategory.valueOf(value);
    }
}
