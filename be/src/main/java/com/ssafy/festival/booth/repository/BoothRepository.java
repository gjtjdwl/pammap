package com.ssafy.festival.booth.repository;

import com.ssafy.festival.booth.domain.Booth;
import com.ssafy.festival.booth.domain.BoothCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BoothRepository extends JpaRepository<Booth, Long> {

    // Fetch Join으로 BoothTime까지 한 번에 조회
    @Query("SELECT DISTINCT b FROM Booth b LEFT JOIN FETCH b.boothTimes WHERE b.festivalId = :festivalId")
    List<Booth> findByFestivalIdWithTimes(@Param("festivalId") Long festivalId);

    @Query("SELECT DISTINCT b FROM Booth b LEFT JOIN FETCH b.boothTimes WHERE b.festivalId = :festivalId AND b.boothCategory = :category")
    List<Booth> findByFestivalIdAndBoothCategoryWithTimes(@Param("festivalId") Long festivalId,
                                                          @Param("category") BoothCategory category);

    // 부스 상세 조회 (단건)
    @Query("SELECT b FROM Booth b LEFT JOIN FETCH b.boothTimes WHERE b.id = :boothId AND b.festivalId = :festivalId")
    Optional<Booth> findByIdAndFestivalIdWithTimes(@Param("boothId") Long boothId,
                                                   @Param("festivalId") Long festivalId);
}

