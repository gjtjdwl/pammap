package com.ssafy.festival.global.common;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "API Response Format")
public record ApiResult<T>(
        @Schema(description = "Response status", example = "SUCCESS") String status,

        @Schema(description = "Response message", example = "Request successful") String message,

        @Schema(description = "Response data") T data) {
    public static <T> ApiResult<T> success(T data) {
        return new ApiResult<>("SUCCESS", "Request successful", data);
    }

    public static <T> ApiResult<T> success(String message, T data) {
        return new ApiResult<>("SUCCESS", message, data);
    }

    public static <T> ApiResult<T> error(String message) {
        return new ApiResult<>("ERROR", message, null);
    }
}
