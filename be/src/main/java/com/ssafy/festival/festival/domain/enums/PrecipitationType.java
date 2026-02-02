package com.ssafy.festival.festival.domain.enums;

public enum PrecipitationType {
    NONE, RAIN, RAIN_SNOW, SNOW, SHOWER;

    public static PrecipitationType fromKma(String value) {
        return switch (value) {
            case "0" -> NONE;
            case "1" -> RAIN;
            case "2" -> RAIN_SNOW;
            case "3" -> SNOW;
            case "4" -> SHOWER;
            default -> throw new IllegalArgumentException("Unknown PTY value: " + value);
        };
    }
}

