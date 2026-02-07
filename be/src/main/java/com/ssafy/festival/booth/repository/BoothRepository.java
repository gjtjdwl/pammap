package com.ssafy.festival.booth.repository;

import com.ssafy.festival.booth.domain.Booth;
import com.ssafy.festival.booth.domain.BoothCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BoothRepository extends JpaRepository<Booth, Long>, BoothRepositoryCustom {

        @Query("SELECT DISTINCT b FROM Booth b LEFT JOIN FETCH b.boothTimes LEFT JOIN FETCH b.zone WHERE b.festivalId = :festivalId")
        List<Booth> findByFestivalIdWithTimes(@Param("festivalId") Long festivalId);

        @Query("SELECT DISTINCT b FROM Booth b LEFT JOIN FETCH b.boothTimes LEFT JOIN FETCH b.zone WHERE b.festivalId = :festivalId AND (:zoneId IS NULL OR b.zone.id = :zoneId)")
        List<Booth> findByFestivalIdAndZoneIdWithTimes(@Param("festivalId") Long festivalId,
                        @Param("zoneId") Long zoneId);

        @Query("SELECT DISTINCT b FROM Booth b LEFT JOIN FETCH b.boothTimes LEFT JOIN FETCH b.zone WHERE b.festivalId = :festivalId AND b.boothCategory = :category AND (:zoneId IS NULL OR b.zone.id = :zoneId)")
        List<Booth> findByFestivalIdAndBoothCategoryAndZoneIdWithTimes(@Param("festivalId") Long festivalId,
                        @Param("category") BoothCategory category, @Param("zoneId") Long zoneId);

        // 부스 상세 조회
        @Query("SELECT b FROM Booth b LEFT JOIN FETCH b.boothTimes WHERE b.id = :boothId AND b.festivalId = :festivalId")
        Optional<Booth> findByIdAndFestivalIdWithTimes(@Param("boothId") Long boothId,
                        @Param("festivalId") Long festivalId);

        // Zone 삭제 시 연결된 부스의 zone을 null로 설정
        @Modifying
        @Query("UPDATE Booth b SET b.zone = null WHERE b.zone.id = :zoneId")
        void clearZoneFromBooths(@Param("zoneId") Long zoneId);
}