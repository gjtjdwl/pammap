package com.ssafy.festival.notice.service;

import com.ssafy.festival.notice.domain.EmergencyNotice;
import com.ssafy.festival.notice.dto.EmergencyNoticeCreateRequest;
import com.ssafy.festival.notice.dto.EmergencyNoticeUpdateRequest;
import com.ssafy.festival.notice.dto.EmergencyNoticeResponse;
import com.ssafy.festival.notice.repository.EmergencyNoticeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ssafy.festival.global.exception.CustomException;

import io.micrometer.core.annotation.Timed;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class EmergencyNoticeService {

    private final EmergencyNoticeRepository emergencyNoticeRepository;

    @Transactional
    @Timed(value = "notice.create", description = "공지사항 생성 시간")
    public Long createNotice(Long festivalId, EmergencyNoticeCreateRequest request) {
        EmergencyNotice notice = request.toEntity(festivalId);
        return emergencyNoticeRepository.save(notice).getId();
    }

    @Timed(value = "notice.getAll", description = "전체 공지 조회 시간")
    public List<EmergencyNoticeResponse> getAllNotices(Long festivalId) {
        return emergencyNoticeRepository.findAllByFestivalIdOrderByCreatedAtDesc(festivalId).stream()
                .map(EmergencyNoticeResponse::from)
                .collect(Collectors.toList());
    }

    public List<EmergencyNoticeResponse> getActiveNotices(Long festivalId) {
        return emergencyNoticeRepository
                .findAllByFestivalIdAndIsActiveTrueAndExpiredAtAfterOrderByCreatedAtDesc(festivalId,
                        LocalDateTime.now(ZoneId.of("Asia/Seoul")))
                .stream()
                .map(EmergencyNoticeResponse::from)
                .collect(Collectors.toList());
    }

    @Transactional
    public void updateNotice(Long noticeId, EmergencyNoticeUpdateRequest request) {
        EmergencyNotice notice = emergencyNoticeRepository.findById(noticeId)
                .orElseThrow(() -> new CustomException(com.ssafy.festival.global.exception.ErrorCode.NOTICE_NOT_FOUND));

        notice.update(request.title(), request.content(), request.isActive(), request.expiredAt(), request.type());
    }

    @Transactional
    public void deleteNotice(Long noticeId) {
        emergencyNoticeRepository.deleteById(noticeId);
    }
}
