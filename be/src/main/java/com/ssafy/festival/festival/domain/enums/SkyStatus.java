package com.ssafy.festival.festival.domain.enums;

public enum SkyStatus {
    CLEAR, CLOUDY, OVERCAST;

    public static SkyStatus fromKma(String value) {
        return switch (value) {
            case "1" -> CLEAR;
            case "3" -> CLOUDY;
            case "4" -> OVERCAST;
            default -> throw new IllegalArgumentException("Unknown SKY value: " + value);
        };
    }
}

