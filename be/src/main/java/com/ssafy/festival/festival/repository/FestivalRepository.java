package com.ssafy.festival.festival.repository;

import com.ssafy.festival.festival.model.Festival;
import com.ssafy.festival.festival.model.ProvinceType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FestivalRepository extends JpaRepository<Festival, Long> {
    List<Festival> findByProvince(ProvinceType province);
}
