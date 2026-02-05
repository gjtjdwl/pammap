package com.ssafy.festival.booth.repository;

import com.ssafy.festival.booth.domain.Booth;
import com.ssafy.festival.booth.domain.BoothCategory;

import java.util.List;

public interface BoothRepositoryCustom {
    // 키워드와 카테고리로 검색
    List<Booth> searchByKeyword(Long festivalId, String keyword, BoothCategory category, Long zoneId);
}
