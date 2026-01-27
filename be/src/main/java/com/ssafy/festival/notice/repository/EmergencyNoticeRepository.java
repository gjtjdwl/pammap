package com.ssafy.festival.notice.repository;

import com.ssafy.festival.notice.domain.EmergencyNotice;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EmergencyNoticeRepository extends JpaRepository<EmergencyNotice, Long> {
    List<EmergencyNotice> findAllByFestivalIdOrderByCreatedAtDesc(Long festivalId);

    List<EmergencyNotice> findAllByFestivalIdAndIsActiveTrueAndExpiredAtAfterOrderByCreatedAtDesc(Long festivalId,
            java.time.LocalDateTime now);
}
