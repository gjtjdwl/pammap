package com.ssafy.festival.festival.domain.enums;

public enum SkyStatus {
    CLEAR,          // 1
    MOSTLY_CLOUDY,  // 3
    CLOUDY;         // 4

    public static SkyStatus from(String code) {
        return switch (code) {
            case "3" -> MOSTLY_CLOUDY;
            case "4" -> CLOUDY;
            default -> CLEAR;
        };
    }
}