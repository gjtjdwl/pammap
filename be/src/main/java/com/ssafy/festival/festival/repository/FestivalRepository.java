package com.ssafy.festival.festival.repository;

import com.ssafy.festival.festival.domain.Festival;
import com.ssafy.festival.festival.domain.enums.ProvinceType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface FestivalRepository extends JpaRepository<Festival, Long>, FestivalRepositoryCustom {
    List<Festival> findByProvince(ProvinceType province);

    @Query("""
                select f
                from Festival f
                join fetch f.images i
                where f.id = :id
            """)
    Optional<Festival> findByIdWithImages(Long id);
}
