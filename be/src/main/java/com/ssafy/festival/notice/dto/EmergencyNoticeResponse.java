package com.ssafy.festival.notice.dto;

import com.ssafy.festival.notice.domain.EmergencyNotice;

import java.time.LocalDateTime;

import io.swagger.v3.oas.annotations.media.Schema;

public record EmergencyNoticeResponse(
        @Schema(description = "공지 ID", example = "1") Long id,
        @Schema(description = "축제 ID", example = "1") Long festivalId,
        @Schema(description = "작성자 ID", example = "100") Long writerId,
        @Schema(description = "공지 제목", example = "긴급 대피 안내") String title,
        @Schema(description = "공지 내용", example = "우천으로 인해 메인 무대가 실내 체육관으로 변경되었습니다.") String content,
        @Schema(description = "긴급 공지 여부", example = "true") Boolean isUrgent,
        @Schema(description = "만료 일시", example = "2026-10-05T18:00:00") LocalDateTime expiredAt,
        @Schema(description = "생성 일시", example = "2026-10-01T10:00:00") LocalDateTime createdAt,
        @Schema(description = "수정 일시", example = "2026-10-01T10:00:00") LocalDateTime updatedAt) {
    public static EmergencyNoticeResponse from(EmergencyNotice entity) {
        return new EmergencyNoticeResponse(
                entity.getId(),
                entity.getFestivalId(),
                entity.getWriterId(),
                entity.getTitle(),
                entity.getContent(),
                entity.getIsUrgent(),
                entity.getExpiredAt(),
                entity.getCreatedAt(),
                entity.getUpdatedAt());
    }
}
