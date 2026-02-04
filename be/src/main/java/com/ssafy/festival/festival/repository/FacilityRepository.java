package com.ssafy.festival.festival.repository;

import com.ssafy.festival.festival.domain.Facility;
import com.ssafy.festival.festival.domain.enums.FacilityCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface FacilityRepository extends JpaRepository<Facility, Long> {
    List<Facility> findByFestivalId(Long festivalId);

    @Query("SELECT f FROM Facility f WHERE f.festival.id = :festivalId AND f.category = :category")
    List<Facility> findByFestivalIdAndCategory(@Param("festivalId") Long festivalId,
            @Param("category") FacilityCategory category);

    List<Facility> findByCategory(FacilityCategory category);

    @Query("SELECT f FROM Facility f WHERE f.festival.id = :festivalId AND (f.name LIKE %:keyword% OR f.description LIKE %:keyword%)")
    List<Facility> searchByKeyword(@Param("festivalId") Long festivalId, @Param("keyword") String keyword);

    List<Facility> findByNameContainingOrDescriptionContaining(String name, String description);
}
