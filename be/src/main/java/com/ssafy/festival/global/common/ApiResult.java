package com.ssafy.festival.global.common;

public record ApiResult<T>(
        String status, // "SUCCESS" or "ERROR"
        String message,
        T data) {
    public static <T> ApiResult<T> success(T data) {
        return new ApiResult<>("SUCCESS", "요청이 성공했습니다.", data);
    }

    public static <T> ApiResult<T> error(String message) {
        return new ApiResult<>("ERROR", message, null);
    }
}
