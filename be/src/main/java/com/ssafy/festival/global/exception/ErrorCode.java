package com.ssafy.festival.global.exception;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

@Getter
@RequiredArgsConstructor
public enum ErrorCode {
    // 400 Bad Request
    INVALID_INPUT_VALUE(HttpStatus.BAD_REQUEST, "입력값이 올바르지 않습니다."),
    INVALID_CATEGORY(HttpStatus.BAD_REQUEST, "잘못된 카테고리입니다."),
    MISSING_PARAMETER(HttpStatus.BAD_REQUEST, "파라미터가 누락되었습니다."),

    // 404 Not Found
    FESTIVAL_NOT_FOUND(HttpStatus.NOT_FOUND, "해당 축제 정보를 찾을 수 없습니다."),
    ZONE_NOT_FOUND(HttpStatus.NOT_FOUND, "해당 존 정보를 찾을 수 없습니다."),
    ZONE_NOT_BELONG_TO_FESTIVAL(HttpStatus.NOT_FOUND, "해당 존은 해당 축제에 속해있지 않습니다."),
    FACILITY_NOT_FOUND(HttpStatus.NOT_FOUND, "해당 시설 정보를 찾을 수 없습니다."),
    FACILITY_NOT_BELONG_TO_FESTIVAL(HttpStatus.NOT_FOUND, "해당 시설은 해당 축제에 속해있지 않습니다."),
    NOTICE_NOT_FOUND(HttpStatus.NOT_FOUND, "해당 공지사항을 찾을 수 없습니다."),
    RESOURCE_NOT_FOUND(HttpStatus.NOT_FOUND, "요청한 리소스를 찾을 수 없습니다."),
    BOOTH_NOT_FOUND(HttpStatus.NOT_FOUND, "해당 부스를 찾을 수 없습니다."),

    // 500 Internal Server Error
    INTERNAL_SERVER_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "서버 내부 오류가 발생했습니다.");

    private final HttpStatus status;
    private final String message;
}
