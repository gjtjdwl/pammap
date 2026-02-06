package com.ssafy.festival.notice.dto;

import com.ssafy.festival.notice.domain.EmergencyNoticeType;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;

public record EmergencyNoticeUpdateRequest(
        @Schema(description = "공지 제목", example = "긴급 미아 발생 알림 (수정)") String title,

        @Schema(description = "공지 내용", example = "내용 수정됨") String content,

        @Schema(description = "활성화 여부", example = "false") Boolean isActive,

        @Schema(description = "공지 만료 일시", example = "2026-12-31T23:59:59") LocalDateTime expiredAt,

        @Schema(description = "공지 타입", example = "NOTICE") EmergencyNoticeType type
// writerId removed as it should not be updated
) {
}
