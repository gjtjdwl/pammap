package com.ssafy.festival.festival.repository;

import com.ssafy.festival.festival.domain.Zone;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ZoneRepository extends JpaRepository<Zone, Long> {
    @Query("""
    select z from Zone z
    join fetch z.spots s
    where z.festival.id = :festivalId
    """)
    List<Zone> findByIdWithSpots(Long festivalId);
}
