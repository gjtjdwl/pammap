package com.ssafy.festival.notice.dto;

import com.ssafy.festival.notice.domain.EmergencyNotice;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;

public record EmergencyNoticeRequest(
        @Schema(description = "공지 제목", example = "긴급 미아 발생 알림") String title,

        @Schema(description = "공지 내용", example = "미아 발생, 김철수(남,9세) 야구모자에 파란 점퍼를 입은 분은 접수처로 와주십시오") String content,

        @Schema(description = "긴급 공지 여부", example = "true") Boolean isUrgent,

        @Schema(description = "공지 만료 일시", example = "2026-12-31T23:59:59") LocalDateTime expiredAt,

        @Schema(description = "작성자 ID", example = "1") Long writerId) {
    public EmergencyNotice toEntity(Long festivalId) {
        return EmergencyNotice.builder()
                .festivalId(festivalId)
                .writerId(writerId)
                .title(title)
                .content(content)
                .isUrgent(isUrgent)
                .expiredAt(expiredAt)
                .build();
    }
}
