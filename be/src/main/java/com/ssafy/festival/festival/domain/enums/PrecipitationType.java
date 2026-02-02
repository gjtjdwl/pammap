package com.ssafy.festival.festival.domain.enums;


public enum PrecipitationType {

    NONE(0, "없음"),

    RAIN(1, "비"),

    RAIN_SNOW(2, "비/눈"),

    SNOW(3, "눈"),

    SHOWER(4, "소나기"),          // 단기 전용

    DRIZZLE(5, "빗방울"),         // 초단기 전용

    DRIZZLE_SNOW(6, "빗방울눈날림"), // 초단기 전용

    SNOW_FLURRY(7, "눈날림");     // 초단기 전용

    private final int code;
    private final String description;

    PrecipitationType(int code, String description) {
        this.code = code;
        this.description = description;
    }

    public int getCode() {
        return code;
    }

    public String getDescription() {
        return description;
    }

    public static PrecipitationType fromKma(String value) {
        if (value == null) {
            return NONE;
        }

        int code = Integer.parseInt(value);

        for (PrecipitationType type : values()) {
            if (type.code == code) {
                return type;
            }
        }

        throw new IllegalArgumentException("Unknown PTY value: " + value);
    }
}