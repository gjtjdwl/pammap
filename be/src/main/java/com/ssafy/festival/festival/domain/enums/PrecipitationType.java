package com.ssafy.festival.festival.domain.enums;

public enum PrecipitationType {
    NONE,           // 0
    RAIN,           // 1
    RAIN_SNOW,      // 2
    SNOW,           // 3
    DRIZZLE,        // 5
    DRIZZLE_SNOW,   // 6
    SNOW_FLURRY;    // 7

    public static PrecipitationType from(String code) {
        return switch (code) {
            case "1" -> RAIN;
            case "2" -> RAIN_SNOW;
            case "3" -> SNOW;
            case "5" -> DRIZZLE;
            case "6" -> DRIZZLE_SNOW;
            case "7" -> SNOW_FLURRY;
            default -> NONE;
        };
    }
}
