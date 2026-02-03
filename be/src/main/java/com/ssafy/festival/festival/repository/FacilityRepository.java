package com.ssafy.festival.festival.repository;

import com.ssafy.festival.festival.domain.Facility;
import com.ssafy.festival.festival.domain.enums.FacilityCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FacilityRepository extends JpaRepository<Facility, Long> {
    List<Facility> findByFestivalId(Long festivalId);

    List<Facility> findByFestivalIdAndCategory(Long festivalId, FacilityCategory category);

    List<Facility> findByCategory(FacilityCategory category);

    List<Facility> findByFestivalIdAndNameContainingOrDescriptionContaining(Long festivalId, String name,
            String description);

    List<Facility> findByNameContainingOrDescriptionContaining(String name, String description);
}
