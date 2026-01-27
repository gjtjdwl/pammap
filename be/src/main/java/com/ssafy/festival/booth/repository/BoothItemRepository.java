package com.ssafy.festival.booth.repository;

import com.ssafy.festival.booth.domain.BoothItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BoothItemRepository extends JpaRepository<BoothItem, Long> {

    // 특정 부스의 아이템 목록 조회
    List<BoothItem> findByBoothId(Long boothId);
}
