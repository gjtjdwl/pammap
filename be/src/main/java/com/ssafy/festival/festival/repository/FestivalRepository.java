package com.ssafy.festival.festival.repository;

import com.ssafy.festival.festival.domain.Festival;
import com.ssafy.festival.festival.domain.enums.ProvinceType;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FestivalRepository extends JpaRepository<Festival, Long>, FestivalRepositoryCustom {
    List<Festival> findByProvince(ProvinceType province);
}
