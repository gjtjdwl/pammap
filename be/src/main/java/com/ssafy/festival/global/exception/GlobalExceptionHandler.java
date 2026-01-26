package com.ssafy.festival.global.exception;

import com.ssafy.festival.global.common.ApiResult;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice(basePackages = "com.ssafy.festival")
@Slf4j
public class GlobalExceptionHandler {

    // 1. Business Logic Exception
    @ExceptionHandler(CustomException.class)
    protected ResponseEntity<ApiResult<Void>> handleCustomException(CustomException e) {
        log.warn("[Business Exception] : {}", e.getErrorCode().getMessage());

        return ResponseEntity
                .status(e.getErrorCode().getStatus())
                .body(ApiResult.error(e.getErrorCode().getMessage()));
    }

    // 2. Unexpected System Exception
    @ExceptionHandler(Exception.class)
    protected ResponseEntity<ApiResult<Void>> handleException(Exception e) {
        log.error("[System Error] : ", e);

        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResult.error("서버 내부 오류가 발생했습니다. 관리자에게 문의하세요."));
    }
}
