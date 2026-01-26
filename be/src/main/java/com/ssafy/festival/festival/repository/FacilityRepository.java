package com.ssafy.festival.festival.repository;

import com.ssafy.festival.festival.model.Facility;
import com.ssafy.festival.festival.model.enums.FacilityCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FacilityRepository extends JpaRepository<Facility, Long> {
    List<Facility> findByFestivalId(Long festivalId);

    List<Facility> findByFestivalIdAndCategory(Long festivalId, FacilityCategory category);
}
