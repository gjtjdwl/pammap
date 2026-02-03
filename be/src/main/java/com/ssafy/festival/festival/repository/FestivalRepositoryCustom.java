package com.ssafy.festival.festival.repository;

import com.ssafy.festival.festival.domain.Festival;
import com.ssafy.festival.festival.domain.enums.ProvinceType;

import com.querydsl.core.Tuple;

import java.util.List;

public interface FestivalRepositoryCustom {
    List<Festival> findTopFestivals(int limit);

    List<Festival> searchFestivals(String keyword, ProvinceType province, Integer month);

    List<Tuple> findNearbyFestivals(Double latitude, Double longitude, int limit, boolean onlyOngoing);
}
