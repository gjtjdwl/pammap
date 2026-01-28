package com.ssafy.festival.global.exception;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

@Getter
@RequiredArgsConstructor
public enum ErrorCode {
    // 400 Bad Request
    INVALID_INPUT_VALUE(HttpStatus.BAD_REQUEST, "Invalid input value"),
    INVALID_CATEGORY(HttpStatus.BAD_REQUEST, "Invalid category"),

    // 404 Not Found
    BOOTH_NOT_FOUND(HttpStatus.NOT_FOUND, "Booth not found"),
    FESTIVAL_NOT_FOUND(HttpStatus.NOT_FOUND, "Festival not found"),

    // 500 Internal Server Error
    INTERNAL_SERVER_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "Internal server error");

    private final HttpStatus status;
    private final String message;
}
